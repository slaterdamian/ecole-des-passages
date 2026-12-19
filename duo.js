const modal=document.createElement('dialog');modal.id='duo';document.body.append(modal)
const foldQuery=matchMedia('(device-posture: folded)'),bookQ=matchMedia('(horizontal-viewport-segments: 2)'),deskQ=matchMedia('(vertical-viewport-segments: 2)')
function pose(){
 let seg=window.viewport?.segments
 if(deskQ.matches||bookQ.matches||seg?.length===2||foldQuery.matches||navigator.devicePosture?.type==='folded')return 1
 return innerWidth>=630?2:0
}
function hasSensor(){return !!navigator.devicePosture||matchMedia('(device-posture: continuous)').matches||foldQuery.matches||!!window.viewport?.segments||matchMedia('(horizontal-viewport-segments: 1)').matches}
let ticket=0
async function voice(i,v=0,slow=false){
 stopAudio();let id=++ticket,n=Math.floor(i/100)
 try{
 if(!voix[n])await packVoice(n)
 if(id!==ticket)return
 let a=playing=new Audio('data:audio/mpeg;base64,'+voix[n][2*(i%100)+v]);a.playbackRate=slow?.72:1;await a.play()
 }catch{if(id===ticket){let msg=$('vmsg')||$('soundStatus');if(msg)msg.textContent='Audio indisponible. Reconnecte-toi ou réessaie.'}}
}
function picks(l){
 let terms=l.words.map(w=>norm(w.fr).split(' ').pop()).concat(norm(l.model).split(' '))
 let ids=terms.map(t=>mots.findIndex(m=>norm(m[0])===t&&t.length>2)).filter(i=>i>=0)
 return uniq(ids.concat([l.id*7, l.id*9]))
}
function fromDeck(i){return {key:'mot:'+i,type:'dictation',fr:mots[i][0],answer:mots[i][0],en:mots[i][2],source:'Les 5 000 mots · '+(i+1)}}
function dailyWord(l,r){let ids=picks(l).filter(i=>!r.some(q=>q.key==='mot:'+i));return fromDeck(ids.find(i=>!state.cards['mot:'+i])??ids[0]??l.id)}
function dueWords(){return Object.keys(state.memo||{}).filter(i=>state.memo[i].date<=dateKey()).sort((a,b)=>state.memo[a].date.localeCompare(state.memo[b].date)).map(Number)}
function launch(){
 let b=btn(' ',()=>begin());b.id='duoLaunch';b.innerHTML='<span class="foldmark"></span><span><strong>Les 5 000 mots</strong><small>'+(mots.length?'6 cartes · '+dueWords().length+' à revoir · Mode Duo':'Ajoute ton paquet personnel')+'</small></span><i>→</i>';main.insertBefore(b,main.querySelector('.hero')?.nextSibling||main.firstChild)
}
let queue,pos,level,lastPose,screenMode,timer,series
function begin(i){
 if(!mots.length){navTo('library');$('packCard')?.scrollIntoView({block:'center'});return}
 let all=mots.map((_,i)=>i),fresh=all.filter(i=>!state.memo?.[i])
 queue=i!=null?[i]:uniq([...dueWords().slice(0,4),...picks(nextLesson()).filter(j=>!state.memo?.[j]).slice(0,2),...fresh,...dueWords(),...shuffle(all)]).slice(0,6)
 pos=0;series=0;if(!modal.open)modal.showModal();newCard()
}
function newCard(){lastPose=pose();level=lastPose===1&&state.autoFold!==false?1:0;draw()}
function leave(){ticket++;stopAudio();modal.close();if(view==='home'||view==='review')render()}
modal.oncancel=e=>{e.preventDefault();leave()}
function header(t){return '<header><button id="quitD">‹ École</button><span class="fine">'+t+'</span><button id="menuD">Réglages</button></header>'}
function draw(){
 screenMode='card';let i=queue[pos],m=mots[i],answer=level===2
 let word=m[0],hint=word.charAt(0)+' '+Array.from(word.slice(1)).map(c=>/[a-zà-ÿ]/i.test(c)?'•':c).join(' ')
 let example=m[4].split(' / ')[0]
 let support=hasSensor()?'Posture active':'Détection par largeur'
 modal.innerHTML=header((pos+1)+' / '+queue.length+' · '+(state.autoFold===false?'Manuel':support))+
 '<div id="pages"><section id="recto"><span class="eyebrow">Dictée orale</span><button class="wave" id="wave" aria-label="Écouter le mot">'+[10,24,15,38,66,44,21,38,57,78,46,31,47,18,31,15,9].map(n=>'<i style="height:'+n+'%"></i>').join('')+'</button><h2>Quel mot entends-tu ?</h2><p>Répète-le, puis épelle-le.</p><div class="row"><button class="sun" id="playD">▶ Écouter</button><button id="slowD">Lentement</button></div><span class="fine" id="vmsg">'+(state.autoFold===false?'Choisis un indice ou la réponse.':hasSensor()?'Entrouvre pour un indice. Ouvre à plat pour vérifier.':'Agrandis la fenêtre ou utilise les boutons.')+'</span></section>'+
 (level?'<section id="verso"><span class="eyebrow">'+(answer?'Réponse':'Indice')+'</span><h2>'+esc(answer?m[1]:hint)+'</h2><p>'+esc(answer?m[3].split(' [')[0]:word.length+' caractères')+'</p>'+(answer?'<div class="row"><button id="paris">▶ Paris</button><button id="canada">▶ Canada</button></div>'+(example?'<p>'+esc(example)+'</p>':'')+(m[5]?'<small>'+esc(m[5].slice(0,120))+'</small>':'')+'<button id="meaning">Sens en anglais</button><p id="gloss" hidden>'+esc(m[2])+'</p>':'<p>Dis le mot dans une phrase.</p>')+'</section>':'<section id="verso" class="waiting"><span class="eyebrow">À voix haute</span><h2>Fais une phrase.</h2><p>Utilise le mot dans une conversation à l’école.</p></section>')+'</div><footer>'+(answer?'<button id="againD">À revoir</button><button class="sun" id="knowD">Je savais ✓</button>':'<button id="hintD">'+(level?'Masquer':'Indice')+'</button><button class="sun" id="answerD">Réponse →</button>')+'</footer>'
 act('quitD',leave);act('menuD',menu);for(let k of ['wave','playD','paris'])act(k,()=>voice(i));act('canada',()=>voice(i,1));act('slowD',()=>voice(i,0,true));act('meaning',()=>{$('gloss').hidden=false;$('meaning').hidden=true;$('gloss').scrollIntoView({block:'nearest'})})
 act('hintD',()=>{level=level?0:1;draw()});act('answerD',()=>{level=2;draw()});act('againD',()=>rate(false));act('knowD',()=>rate(true))
}
function rate(ok){
 ticket++;stopAudio();let i=queue[pos];state.memo=state.memo||{};let box=ok?Math.min(5,(state.memo[i]?.box||0)+1):0;state.memo[i]={box,date:dateAdd([1,1,3,7,14,30][box])};if(ok)series++;if(!state.days.includes(dateKey()))state.days.push(dateKey());save()
 if(++pos<queue.length)return newCard()
 screenMode='end';modal.innerHTML='<header><button id="quitD">‹ École</button></header><div class="panel stack"><h1>Série terminée</h1><p>'+series+' / '+queue.length+' mots reconnus · Auto-évaluation</p><button class="sun" id="moreD">Nouvelle série</button><button id="listD">Explorer les mots</button></div>';act('moreD',()=>begin());act('quitD',leave);act('listD',menu)
}
function menu(){
 screenMode='menu';modal.innerHTML='<header><button id="quitD">‹ École</button><button id="backD">Retour</button></header><div class="panel stack"><h2>Mode Duo</h2><label><input id="autoD" type="checkbox" '+(state.autoFold!==false?'checked':'')+'> Réagir à l’ouverture</label><p id="diag"></p><p class="fine">Safari 27.1 · Réglages → Apps → Safari → Avancé → Feature Flags. Active Device Posture API et Viewport Segments API. Sans ces options, seule la largeur est utilisée. En fenêtre partagée, préfère le mode manuel.</p><h3>Les 5 000 mots</h3><p>'+Object.keys(state.memo||{}).length+' cartes étudiées</p><input type="search" placeholder="Chercher un mot ou un numéro…" id="findD"><div id="hits"></div></div>'
 act('quitD',leave);act('backD',()=>pos>=queue.length?begin():draw());$('autoD').onchange=e=>{state.autoFold=e.target.checked;save()};$('findD').oninput=()=>{let t=norm($('findD').value);$('hits').innerHTML=mots.map((m,i)=>[m[0],i]).filter(([w,i])=>norm(w).includes(t)||String(i+1)===t).sort((a,b)=>Number(norm(b[0])===t)-Number(norm(a[0])===t)).slice(0,40).map(([w,i])=>'<button class="entry" data-idx="'+i+'">'+esc(w)+'<span>'+(i+1)+' ›</span></button>').join('')||'Aucun résultat';$('hits').querySelectorAll('button').forEach(b=>b.onclick=()=>begin(+b.dataset.idx))};$('findD').oninput();sense()
}
function sense(){clearTimeout(timer);timer=setTimeout(()=>{if(!modal.open)return;let p=pose();if($('diag'))$('diag').textContent=(hasSensor()?'API détectée':'Largeur seule')+' · '+innerWidth+' × '+innerHeight+' · '+['Compact','Plié','Large'][p];if(screenMode==='card'&&p!==lastPose&&state.autoFold!==false){level=p;draw()}lastPose=p},220)}
for(let obj of [navigator.devicePosture,foldQuery,bookQ,deskQ])obj?.addEventListener?.('change',sense)
for(let ev of ['resize','pageshow','focus'])window.addEventListener(ev,sense)
document.addEventListener('visibilitychange',sense)
