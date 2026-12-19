'use strict';
const places=Object.keys(rooms),names=['Journal','Accueil','Classe','Gare','Café','Studio','Marché','Bibliothèque','Quartier']
let district=null,layout='',street,selected,station=0,streetCue,streetAnswer
function posture(){
 const seg=window.viewport?.segments
 const how=state.mode||'auto'
 layout=how!=='auto'?how:deskQ.matches||(seg?.length===2&&seg[1].top>seg[0].top)||((foldQuery.matches||navigator.devicePosture?.type==='folded')&&innerWidth>innerHeight&&!bookQ.matches)?'desk':pose()===1?'book':pose()===2?'wide':'pocket'
 document.body.className=layout
 if($('poseLabel'))$('poseLabel').textContent=({desk:'Pupitre',book:'Livre',wide:'Panorama',pocket:'Poche'})[layout]
 document.querySelectorAll('.unfold').forEach(e=>{if(!e.dataset.fixed)e.open=layout==='book'||layout==='desk'})
 if($('subtitles')&&session&&!session.feedback){
 let reveal=layout==='book'||layout==='desk'
 $('subtitles').hidden=!reveal
 if(reveal)session.assisted=true
 }
}
for(let o of [navigator.devicePosture,bookQ,deskQ,foldQuery])o?.addEventListener?.('change',posture)
window.addEventListener('resize',posture);window.addEventListener('pageshow',posture)
function modeSelector(){return '<select aria-label="Disposition" id="mode" style="width:auto;max-width:150px;font-size:13px">'+Object.entries({auto:'Auto',pocket:'Poche',book:'Livre',desk:'Pupitre',wide:'Panorama'}).map(([k,v])=>'<option value="'+k+'" '+((state.mode||'auto')===k?'selected':'')+'>'+v+'</option>').join('')+'</select>'}
function hookMode(){if($('mode'))$('mode').onchange=e=>{state.mode=e.target.value;save();posture()};posture()}
function scene(k,content=''){let n=places.indexOf(k);return '<div class="world" role="group" aria-label="'+rooms[k][0]+'" style="background-position:'+((n%3)*50)+'% '+(Math.floor(n/3)*50)+'%">'+content+'</div>'}
function home(){
 let l=nextLesson(),k=district||l.room,group=lessons.filter(x=>x.room===k),a=district?group.find(x=>!state.done[x.id])||group[0]:l
 let coords=[[37,34],[50,56],[59,33],[83,25],[16,59],[78,52],[22,87],[18,23],[72,84]]
 main.innerHTML='<div class="route"><div><span class="eyebrow">'+(district?rooms[k][0]:'Mission du jour')+' · '+a.id+'/28</span><h2>'+esc(a.title)+'</h2><div class="small">'+esc(a.focus)+'</div></div><button class="btn primary" id="start">Entrer →</button></div><div class="atlas">'+places.map((v,i)=>'<button style="left:'+coords[i][0]+'%;top:'+coords[i][1]+'%" class="'+(k===v?'now':'')+'" data-place="'+v+'">'+names[i]+'</button>').join('')+'</div><div class="dock"><button class="btn" id="loupe">À la loupe</button><button class="btn" id="journal">Carnet</button><button class="btn" id="cards">5 000 mots</button><button class="btn" id="rue">Urbanisme</button><button class="btn" id="radio">Studio</button></div><div class="row between"><span class="small">'+rooms[k][2]+' · '+esc(a.story)+'</span>'+modeSelector()+'</div>'+(district?'<section class="stack">'+group.map(x=>'<button class="lesson-row" data-go="'+x.id+'">'+(state.done[x.id]?'✓ ':'')+esc(x.title)+'</button>').join('')+'<button class="btn" id="today">Mission du jour</button></section>':'')
 act('start',()=>{district=null;startLesson(a)});act('today',()=>{district=null;home()});act('cards',()=>begin());act('loupe',()=>locate(k));act('journal',notebook);act('rue',()=>road(0));act('radio',()=>studio(0))
 main.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{district=b.dataset.place;home()})
 main.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{district=null;startLesson(lessons[+b.dataset.go-1])});hookMode()
}
function map(){oldMap();main.querySelectorAll('.door').forEach(e=>e.remove());let b=btn('Ouvrir la carte de la ville',()=>navTo('home'),'primary');main.prepend(b)}
function remember(w){state.notes=state.notes||{};state.notes[w.fr]={...w,date:dateKey()};save()}
function notebook(){
 let list=Object.values(state.notes||{}).reverse()
 main.innerHTML='<div class="row between"><h1>Mon carnet</h1><button id="ret" class="btn">Carte</button></div><p>'+list.length+' objets découverts · '+(state.heard||0)+' dictées sans texte · '+(state.streets||0)+' rues aménagées</p><div class="spread"><section class="entrylist">'+(list.length?list.map((w,i)=>'<article><b>'+esc(w.fr)+'</b><p>'+esc(w.cue)+'</p><button class="btn" data-note="'+i+'">Écouter</button><details><summary>Sens en anglais</summary>'+esc(w.en)+'</details></article>').join(''):'Explore les lieux de la ville pour y inscrire tes premières découvertes.')+'</section><section class="sheet"><h3>Mon journal en français</h3><p>Raconte ta journée en trois phrases.</p><textarea id="memo" rows="10" lang="fr">'+esc(state.journal||'')+'</textarea><div id="memook" class="small"></div><button class="btn" id="train">Réviser mes objets</button><div id="soundStatus"></div></section></div>'
 act('ret',()=>navTo('home'));$('memo').oninput=e=>{state.journal=e.target.value;save();$('memook').textContent=persistent?'Enregistré sur cet appareil':'Stockage indisponible'}
 main.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>say(list[+b.dataset.note].fr));$('train').disabled=!list.some(w=>!w.spot);act('train',()=>startReview(shuffle(list.filter(w=>!w.spot)).slice(0,6).map(w=>wordQ(lessons.find(l=>l.words.some(x=>x.fr===w.fr)),w))))
}
function lessonView(){
 oldLesson();if(!session)return
 let s=session,q=current(),l=s.l||lessons.find(x=>x.words.some(w=>w.fr===q.word?.fr))||lessons[0],k=l.room
 let old=[...main.children],heading=old.shift(),stage=main.querySelector('.stage'),picture=scene(k),name=rooms[k][2],feedback=s.feedback
 if(stage){
 let positions=[[22,73],[49,49],[75,77],[85,29]]
 let things=[...stage.querySelectorAll('[data-object]')]
 picture=scene(k,'<button class="drawer" style="left:24%;top:22%" id="drawer">Sac +</button>')
 let t=document.createElement('div');t.innerHTML=picture;let world=t.firstElementChild
 things.forEach((b,j)=>{
 b.classList.remove('object');b.classList.add('thing');b.style.left=positions[j][0]+'%';b.style.top=positions[j][1]+'%';b.querySelector('small')?.remove()
 let w=s.opts[j],timer,held=false,orig=b.onclick
 b.onpointerdown=()=>{held=false;timer=setTimeout(()=>{held=true;remember(w);say(w.fr);$('discovery').textContent=w.fr+' · '+w.cue},520)}
 b.onpointercancel=b.onpointerup=b.onpointerleave=()=>clearTimeout(timer)
 b.oncontextmenu=e=>e.preventDefault()
 b.onclick=()=>{if(held){held=false;return}remember(w);orig()}
 if(j===3&&!feedback&&s.bag!==s.index)b.hidden=true
 world.append(b)
 })
 world.querySelector('#drawer').onclick=e=>{s.bag=s.index;things[3].hidden=false;e.target.hidden=true}
 if(feedback||s.bag===s.index)world.querySelector('#drawer').hidden=true
 picture=world
 }
 let journey=document.createElement('div');journey.id='journey'
 let left=document.createElement('section'),right=document.createElement('section');left.className='folio';right.className='sheet'
 if(typeof picture==='string')left.innerHTML=picture;else left.append(picture)
 let notes=document.createElement('div');notes.className='stack'
 notes.innerHTML='<div class="row between"><b>'+name+'</b><span class="eyebrow" id="poseLabel"></span></div><div class="extra"><p class="noteline">'+esc(l.story)+'</p></div>'+(stage?'<div class="small" id="discovery">'+(state.prefs.labels?s.opts.map((w,i)=>(i+1)+' · '+esc(w.fr)).join(' / '):'Ouvre le sac. Maintiens un objet pour apprendre son nom.')+'</div>':'')+'<details class="unfold"><summary>Mon carnet</summary><p>'+esc(l.focus)+'</p><p>'+esc(q.why||Object.keys(state.notes||{}).slice(-4).join(' · ')||'Écoute puis répète à voix haute.')+'</p></details>'
 left.append(notes);journey.append(left,right);for(let node of old)if(node!==stage)right.append(node)
 main.innerHTML='';main.append(heading,journey)
 let controls=document.createElement('div');controls.className='row between';controls.innerHTML='<button class="btn" id="returnTown">‹ Carte</button>'+modeSelector();right.append(controls);act('returnTown',()=>navTo('home'))
 if(q.type==='dictation'&&!s.show&&!feedback){let txt=document.createElement('p');txt.id='subtitles';txt.textContent=q.fr;txt.hidden=true;left.append(txt)}
 if(q.type==='dictation'&&feedback&&s.logged!==s.index){s.logged=s.index;if(!s.assisted&&!s.show&&feedback.ok)state.heard=(state.heard||0)+1;save()}
 if(q.type==='tiles'&&!feedback){
 let target=$('tilebox');target.ondragover=e=>e.preventDefault();target.ondrop=e=>{e.preventDefault();let b=main.querySelector('[data-tile="'+Number(e.dataTransfer.getData('text/plain'))+'"]');if(b&&!b.disabled)b.click()}
 main.querySelectorAll('[data-tile]').forEach(b=>{b.draggable=true;b.ondragstart=e=>e.dataTransfer.setData('text/plain',b.dataset.tile)})
 }
 if(q.type==='speak'){let model=$('model');if(model){let extra=btn('Répéter avec le modèle',()=>say(q.answer,true));model.append(extra)}}
 if(feedback&&q.type==='object'){remember(q.word);$('discovery').textContent='Dans le carnet · '+q.word.fr}
 hookMode()
}
const crossSections=[
 ['TPCCPT','TVCCVT','Remplace les deux files de stationnement par des pistes cyclables. Garde les trottoirs et les deux voies de circulation.'],
 ['TVCCT','TVBCT','En partant de la gauche, réserve la première voie de circulation aux bus. Conserve la piste cyclable.'],
 ['TCPCCT','TVBBVT','Garde les trottoirs. Au centre, crée deux voies de bus. Place une piste cyclable de chaque côté, entre le bus et le trottoir.'],
 ['TPCCPT','TACCAT','Plante une rangée d’arbres entre chaque trottoir et la chaussée. Supprime le stationnement.'],
 ['TACCAT','TAVVAT','Piétonnise la rue en gardant les arbres et les trottoirs. Autorise seulement les vélos sur les deux voies du centre.']
]
const paving={T:'Trottoir',V:'Piste cyclable',P:'Stationnement',C:'Circulation',B:'Bus',A:'Arbres'}
function shellActivity(k,title,copy,body){
 cleanup();view='atelier';chrome()
 main.innerHTML='<div id="journey"><div class="folio">'+scene(k)+'<div class="stack"><span class="eyebrow">'+rooms[k][2]+'</span><h2>'+title+'</h2>'+copy+'</div></div><div class="sheet"><div class="row between"><button class="btn" id="exitA">‹ Ville</button>'+modeSelector()+'</div>'+body+'<div id="soundStatus" role="status"></div></div></div>'
 act('exitA',()=>navTo('home'));hookMode();window.scrollTo(0,0)
}
function road(n){
 station=n;let [start,end,msg]=crossSections[n];street=start.split('');selected=-1
 shellActivity('ville','Le boulevard · '+(n+1)+'/5','<button class="btn" id="hearRoad">Écouter Léa</button><details class="unfold" id="scriptRoad"><summary>Lire la consigne</summary><p>'+msg+'</p></details>','<p>Choisis une bande de la rue, puis sa nouvelle fonction.</p><div id="lanes" class="road"></div><div class="row" id="palette"></div><div id="verdict" role="status"></div><div class="row"><button id="undo" class="btn">Recommencer</button><button class="btn primary" id="verify">Valider</button></div>')
 act('hearRoad',()=>{if(!window.speechSynthesis?.getVoices().some(v=>v.lang.startsWith('fr')))$('scriptRoad').open=true;say(msg)})
 function paint(){
 $('lanes').innerHTML=street.map((a,i)=>'<button data-kind="'+a+'" class="'+(selected===i?'chosen':'')+'" aria-pressed="'+(selected===i)+'">'+paving[a]+'</button>').join('')
 Array.from($('lanes').children).forEach((b,i)=>b.onclick=()=>{selected=i;paint()})
 }
 for(let [a,label] of Object.entries(paving))$('palette').append(btn(label,()=>{if(selected<0){$('verdict').textContent='Choisis d’abord une bande.';return}street[selected]=a;selected=-1;$('verdict').textContent='';paint()}))
 paint();act('undo',()=>road(n));act('verify',()=>{
 let misses=street.filter((a,i)=>a!==end[i]).length
 if(misses){$('verdict').textContent='Encore '+misses+' modification(s). Vérifie la bande nº '+(street.findIndex((v,i)=>v!==end[i])+1)+' en partant de la gauche.';return}
 state.plans=state.plans||{};state.plans[n]=1;state.streets=Object.keys(state.plans).length;save()
 $('verdict').textContent='Projet adopté ! Explique ton choix à voix haute.';$('palette').innerHTML='';$('lanes').querySelectorAll('button').forEach(b=>b.disabled=true);$('verify').textContent=n<4?'Projet suivant →':'Retour en ville';act('verify',()=>n<4?road(n+1):navTo('home'))
 })
}
async function plotAudio(url,id){
 let ac
 try{
 let buf=await (await fetch(url)).arrayBuffer();ac=new (window.AudioContext||window.webkitAudioContext)();let decoded=await ac.decodeAudioData(buf);let x=decoded.getChannelData(0),c=$(id);if(!c)return
 let pen=c.getContext('2d');pen.clearRect(0,0,600,100);pen.fillStyle='#fed38d'
 for(let j=0;j<150;j++){let peak=0;for(let i=Math.floor(j*x.length/150);i<(j+1)*x.length/150;i+=3)peak=Math.max(peak,Math.abs(x[i]||0));let h=2+Math.min(96,peak*120);pen.fillRect(j*4,50-h/2,3,h)}
 c.hidden=false
 }catch{}finally{ac?.close()}
}
let soundCycle=0
function studio(n){
 let l=nextLesson(),tracks=uniq([l.model,...l.refs.map(i=>corpus.find(c=>c.id===i).fr),l.speak])
 let t=tracks[n],src=AUDIO_MAP[t],key=++soundCycle
 shellActivity(l.room,'Studio oral','<p>Écoute, répète, puis parle avec le modèle.</p><details class="unfold"><summary>Texte français</summary><p>'+esc(t)+'</p></details><canvas id="origPlot" class="soundplot" width="600" height="100" hidden></canvas><div class="row"><button class="btn" id="orig">▶ Modèle</button><button class="btn" id="slower">Lentement</button></div>','<h3>Ta voix · '+(n+1)+' / '+tracks.length+'</h3><div class="row"><button class="btn primary" id="record">Enregistrer</button><button class="btn" id="stopRec" disabled>Arrêter</button></div><div id="recStatus" role="status"></div><canvas class="soundplot" width="600" height="100" hidden id="minePlot"></canvas><audio controls id="playback" class="hidden"></audio><button id="compare" class="btn" disabled>Modèle puis ma voix</button><p class="small">Compare le rythme et les pauses. Ton enregistrement est temporaire.</p><div class="row"><button class="btn" id="lastTrack">Précédent</button><button class="btn primary" id="track">Suivant →</button></div>')
 if(src&&location.protocol!=='file:')plotAudio(src,'origPlot');else $('soundStatus').textContent="Courbe du modèle disponible en mode hébergé."
 let playback=$('playback')
 function play(rate,compare){
 playback.pause();stopAudio();if(!src){say(t,rate<1);return}
 let a=playing=new Audio(src);a.playbackRate=rate;a.onended=()=>{if(compare&&key===soundCycle&&playback.isConnected)playback.play().catch(()=>$('recStatus').textContent='Touche le lecteur pour écouter ta voix.')};a.play().catch(()=>say(t,rate<1))
 }
 act('orig',()=>play(1));act('slower',()=>play(.74));act('record',()=>{playback.pause();recordVoice()});act('stopRec',stopRecording)
 playback.onloadedmetadata=()=>{if(!playback.isConnected)return;$('compare').disabled=!src;plotAudio(playback.src,'minePlot')}
 act('compare',()=>play(1,true));$('lastTrack').disabled=n===0;act('lastTrack',()=>studio(n-1));act('track',()=>studio((n+1)%tracks.length))
}
posture()
const detailsCity=[
 ['la fenêtre','Elle laisse entrer la lumière.',51,21],['l’escalier','On monte les marches.',79,42],['le tableau','On écrit dessus avec une craie.',58,30],['l’horloge','Elle indique l’heure.',82,22],['le store','Il protège la terrasse du soleil.',72,14],['le lit','On y dort.',79,65],['les tomates','Elles sont rouges et se vendent au kilo.',61,81],['la lampe','Elle éclaire la table.',75,71],['le tramway','Il roule sur des rails dans la rue.',80,58]
]
function locate(k){
 let i=places.indexOf(k),[word,clue,x,y]=detailsCity[i]
 shellActivity(k,'À la loupe','<p>Touche '+word+' dans le dessin.</p><button class="btn" id="hearIt">Écouter</button>','<h3>Repérage · '+(i+1)+'/9</h3><p id="hotHint">'+clue+'</p><button class="btn" id="helpIt">Montrer la zone</button><button id="nextIt" class="btn primary">Changer de lieu</button>')
 let w=main.querySelector('.world');w.style.cursor='crosshair';w.style.aspectRatio='1.5';let solved=false
 function show(){w.innerHTML='<button aria-label="'+word+'" style="left:'+x+'%;top:'+y+'%;background:#ffcf6655;border:3px solid white">+</button>';w.firstElementChild.onclick=e=>{e.stopPropagation();win()}}
 function win(){if(solved)return;solved=true;remember({fr:word,cue:clue,en:['window','stairs','blackboard','clock','awning','bed','tomatoes','lamp','tram'][i],spot:k});$('hotHint').textContent='Trouvé ! '+word+' · '+clue+' Dans ton carnet.';show();$('helpIt').hidden=true;$('nextIt').textContent='Continuer →';say(word)}
 w.onclick=e=>{if(solved)return;let r=w.getBoundingClientRect(),dx=x-100*(e.clientX-r.left)/r.width,dy=y-100*(e.clientY-r.top)/r.height;if(Math.hypot(dx,dy*.75)<17)win();else $('hotHint').textContent='Cherche '+(Math.abs(dx)>Math.abs(dy)?dx>0?'plus à droite.':'plus à gauche.':dy>0?'plus bas.':'plus haut.')}
 act('hearIt',()=>say(word));act('helpIt',show);act('nextIt',()=>locate(places[(i+1)%9]))
}
