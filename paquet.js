'use strict';
// Personal pack: the 5,000-word deck and the course recordings are not published with the site.
// They are read from the user's own ZIP and kept in this browser's Cache Storage only.
window.mots=[];window.voix={};window.SOURCE_AUDIO={};
const PACK='mots-prives-v1',packUrl=n=>new URL('./paquet-prive/'+n,location.href).href;
async function packRead(n){return (await (await caches.open(PACK)).match(packUrl(n)))||null}
async function packVoice(n){let r=await packRead('voix-'+n);if(!r)throw Error('Voix absente');return voix[n]=await r.json()}
async function packLoad(){
 if(!('caches'in window)||!(await caches.has(PACK)))return false
 let r=await packRead('mots');if(!r)return false
 for(let k of ['normal','shadow']){let a=await packRead(k);if(a&&!SOURCE_AUDIO[k])SOURCE_AUDIO[k]=URL.createObjectURL(await a.blob())}
 window.mots=await r.json();return true
}
// Minimal ZIP reader: stored and deflated entries, no ZIP64.
async function zipEntries(file){
 let tailAt=Math.max(0,file.size-65557),t=new DataView(await file.slice(tailAt).arrayBuffer()),e=t.byteLength-22
 while(e>=0&&t.getUint32(e,true)!==0x06054b50)e--
 if(e<0)throw Error('ce fichier n’est pas un ZIP')
 let count=t.getUint16(e+10,true),size=t.getUint32(e+12,true),at=t.getUint32(e+16,true)
 let d=new DataView(await file.slice(at,at+size).arrayBuffer()),out=new Map(),p=0
 for(let i=0;i<count;i++){
 if(d.getUint32(p,true)!==0x02014b50)throw Error('ZIP illisible')
 let n=d.getUint16(p+28,true),name=new TextDecoder().decode(new Uint8Array(d.buffer,p+46,n))
 out.set(name,{method:d.getUint16(p+10,true),size:d.getUint32(p+20,true),at:d.getUint32(p+42,true)})
 p+=46+n+d.getUint16(p+30,true)+d.getUint16(p+32,true)
 }
 return out
}
async function zipRead(file,z){
 let h=new DataView(await file.slice(z.at,z.at+30).arrayBuffer()),from=z.at+30+h.getUint16(26,true)+h.getUint16(28,true)
 let body=file.slice(from,from+z.size)
 if(z.method===0)return body
 if(z.method!==8||!('DecompressionStream'in window))throw Error('compression non prise en charge par ce navigateur')
 return new Response(body.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob()
}
async function packImport(file,progress){
 let all=await zipEntries(file),find=re=>{for(let [n,z] of all)if(re.test(n))return z}
 let list=find(/(^|\/)mots\.js$/);if(!list)throw Error('mots.js est absent de ce ZIP')
 let parse=async(z,re)=>{let t=(await (await zipRead(file,z)).text()).trim(),m=re.exec(t);if(!m)throw Error('format inattendu');return JSON.parse(t.slice(m[0].length,t.lastIndexOf(']')+1))}
 let words=await parse(list,/^window\.mots\s*=\s*/)
 if(!Array.isArray(words)||!words.length||!words.every(w=>Array.isArray(w)&&w.length>=6&&w.every(x=>typeof x==='string')))throw Error('liste de mots inattendue')
 let parts=Math.ceil(words.length/100),voices=[]
 for(let i=0;i<parts;i++){let z=find(new RegExp('(^|/)voix/'+i+'\\.js$'));if(!z)throw Error('voix/'+i+'.js est absent');voices.push(z)}
 await navigator.storage?.persist?.().catch(()=>{})
 await caches.delete(PACK);let c=await caches.open(PACK)
 try{
 for(let i=0;i<parts;i++){
 let v=await parse(voices[i],/^window\.voix\[\d+\]\s*=\s*/)
 if(!Array.isArray(v)||v.length!==2*Math.min(100,words.length-i*100))throw Error('voix/'+i+'.js est incomplet')
 await c.put(packUrl('voix-'+i),new Response(JSON.stringify(v),{headers:{'Content-Type':'application/json'}}));progress(Math.round(100*(i+1)/(parts+1)))
 }
 for(let [k,re] of [['normal',/(^|\/)audio\/conversation\.mp3$/],['shadow',/(^|\/)audio\/shadowing\.mp3$/]]){let z=find(re);if(z)await c.put(packUrl(k),new Response(await zipRead(file,z),{headers:{'Content-Type':'audio/mpeg'}}))}
 await c.put(packUrl('mots'),new Response(JSON.stringify(words),{headers:{'Content-Type':'application/json'}}))
 }catch(e){await caches.delete(PACK);throw e}
 window.voix={};packForget();await packLoad()
}
function packForget(){for(let k in SOURCE_AUDIO)URL.revokeObjectURL(SOURCE_AUDIO[k]);window.SOURCE_AUDIO={}}
function packSection(){
 let on=mots.length>0
 return '<section class="card stack" id="packCard"><div class="row between"><h3>Mon paquet personnel</h3><span class="pill">'+(on?mots.length.toLocaleString('fr-FR')+' mots':'à ajouter')+'</span></div><p class="small">'+(on?'Les mots, leurs voix et les enregistrements du cours sont sur cet appareil. Ils ne sont pas publiés avec le site.':'Choisis le fichier Ecole_des_Passages_Ville.zip pour ajouter les 5 000 mots, leurs voix et les enregistrements du cours. Ils restent sur cet appareil.')+'</p><p class="small" lang="en">'+(on?'Your pack stays in this browser only.':'Pick your own ZIP once per device. Nothing is uploaded. About 100 MB of storage is used.')+'</p>'+(on?(SOURCE_AUDIO.normal?'<div class="audio"><b>Conversation</b><audio controls preload="none" src="'+SOURCE_AUDIO.normal+'"></audio></div>':'')+(SOURCE_AUDIO.shadow?'<div class="audio"><b>Shadowing</b><audio controls preload="none" src="'+SOURCE_AUDIO.shadow+'"></audio></div>':'')+'<button class="btn" id="packDrop">Retirer de cet appareil</button>':'<input type="file" id="packFile" aria-label="Fichier ZIP du paquet personnel">')+'<div class="small" id="packStatus" role="status"></div></section>'
}
function packHook(){
 act('packDrop',async()=>{stopAudio();await caches.delete(PACK);packForget();window.mots=[];window.voix={};library()})
 let f=$('packFile');if(f)f.onchange=async()=>{
 let file=f.files[0];if(!file)return;f.disabled=true
 let tell=t=>{if($('packStatus'))$('packStatus').textContent=t}
 tell('Lecture du ZIP…')
 try{await packImport(file,p=>tell('Importation… '+p+' %'));if(view==='library')library();tell('Paquet ajouté ✓')}
 catch(e){f.disabled=false;f.value='';tell('Import impossible : '+(e?.name==='QuotaExceededError'?'espace insuffisant sur cet appareil':e.message))}
 }
}
window.addEventListener('DOMContentLoaded',()=>packLoad().then(ok=>{if(ok&&!session&&(view==='home'||view==='review'||view==='library'))render()}).catch(e=>console.warn('Pack unavailable',e)))
