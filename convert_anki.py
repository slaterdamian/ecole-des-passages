#!/usr/bin/env python3
"""Convert a local Anki package to French/English JSON without running Anki.
Usage: python convert_anki.py deck.apkg --inspect
       python convert_anki.py deck.apkg --french 2 --english 3 -o french.json
Columns are 1-based. Inspect each note type before choosing.
"""
import argparse, ctypes, ctypes.util, json, sqlite3, tempfile, zipfile, sys
from pathlib import Path

def zstd_decompress(data):
    try:
        import zstandard as zstd
        with zstd.ZstdDecompressor().stream_reader(data) as r:return r.read()
    except ImportError:
        lib=ctypes.util.find_library('zstd')
        if not lib:raise RuntimeError('Compressed Anki database. Install zstandard: python -m pip install zstandard, or export notes from Anki Desktop.')
        z=ctypes.CDLL(lib);z.ZSTD_getFrameContentSize.argtypes=[ctypes.c_void_p,ctypes.c_size_t];z.ZSTD_getFrameContentSize.restype=ctypes.c_ulonglong
        z.ZSTD_decompress.argtypes=[ctypes.c_void_p,ctypes.c_size_t,ctypes.c_void_p,ctypes.c_size_t];z.ZSTD_decompress.restype=ctypes.c_size_t
        z.ZSTD_isError.argtypes=[ctypes.c_size_t];z.ZSTD_isError.restype=ctypes.c_uint
        src=ctypes.create_string_buffer(data);size=z.ZSTD_getFrameContentSize(src,len(data))
        if size>=2**64-2 or size>1024**3:raise RuntimeError('Install zstandard to read this database: python -m pip install zstandard')
        dst=ctypes.create_string_buffer(size);n=z.ZSTD_decompress(dst,size,src,len(data))
        if z.ZSTD_isError(n):raise RuntimeError('Zstandard decompression failed')
        return dst.raw[:n]

def get_notes(package):
    with zipfile.ZipFile(package) as z:
        db=next((n for n in ('collection.anki21b','collection.anki21','collection.anki2') if n in z.namelist()),None)
        if not db:raise RuntimeError('No Anki collection database found')
        data=z.read(db)
    if not data.startswith(b'SQLite format 3\x00'):data=zstd_decompress(data)
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'notes.sqlite';path.write_bytes(data)
        conn=sqlite3.connect(str(path));rows=conn.execute('SELECT id,mid,flds FROM notes ORDER BY id').fetchall();names={}
        try:
            models=json.loads(conn.execute('SELECT models FROM col').fetchone()[0]);names={str(k):[f['name'] for f in v['flds']] for k,v in models.items()}
        except Exception:
            try:
                for mid,ord,name in conn.execute('SELECT ntid,ord,name FROM fields ORDER BY ntid,ord'):names.setdefault(str(mid),[]).append(name)
            except sqlite3.Error:pass
        conn.close()
    return [(i,str(m),f.split('\x1f')) for i,m,f in rows],names

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('package');p.add_argument('--inspect',action='store_true');p.add_argument('--french',type=int);p.add_argument('--english',type=int,default=0);p.add_argument('--model');p.add_argument('-o','--output',default='french-anki.json');a=p.parse_args()
    rows,names=get_notes(a.package);mids=list(dict.fromkeys(m for _,m,_ in rows))
    if a.inspect or a.french is None:
        for m in mids:
            subset=[f for _,mid,f in rows if mid==m];print(f'\nModel {m} ({len(subset)} notes)')
            for j in range(len(subset[0])):
                label=names.get(m,[]);print(f'  {j+1}: {label[j] if j<len(label) else "Field"} = {subset[0][j][:180]}')
        print('\nChoose the French and optional English column using --french N --english N. For multiple note types use --model ID.');return
    if len(mids)>1 and not a.model:raise RuntimeError('Multiple note types: inspect and select --model ID first.')
    if a.french<1 or a.english<0 or a.french==a.english:raise RuntimeError('Choose valid, distinct 1-based columns')
    vals=[]
    for _,mid,f in rows:
        if a.model and mid!=a.model:continue
        if a.french>len(f) or a.english>len(f):raise RuntimeError('Column does not exist for selected note type')
        vals.append({'fr':f[a.french-1],'en':f[a.english-1] if a.english else ''})
    if not vals:raise RuntimeError('No matching notes')
    Path(a.output).write_text(json.dumps(vals,ensure_ascii=False),encoding='utf-8');print(f'Exported {len(vals)} notes to {a.output}. Import this file under Médiathèque → Mon Anki.')
if __name__=='__main__':
    try:main()
    except Exception as e:print('Error:',e,file=sys.stderr);sys.exit(1)
