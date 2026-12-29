import {storyScene} from './workshop.js'
import {initial,stats,status,tick,advance,goals,chapters,machines,installed,restore} from './story.js'
import {board,resetBoard,selectPin,readout} from './board.js'
import {pairs} from './factory.js'
import {unlock,sound,mix,hiss} from './audio.js'
const $=q=>document.querySelector(q),dialog=$('dialog'),canvas=$('#bench'),key='infinitum-reveil-21',oldKey='infinitum-reveil-2'
const paths={
 board:'M3 3V9M9 3V9M2 9H10V12Q10 16 6 16V18Q6 22 12 22T18 18V10M15 7A3 3 0 1 1 21 7A3 3 0 1 1 15 7',
 journal:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 city:'M2 21H22M4 20V11L9 8V20M9 10V5L12 2L15 5V20M15 12L20 9V20M12 8V10M12 14V16',
 drive:'M13 8a5 5 0 1 1-10 0a5 5 0 1 1 10 0M8 1V3M8 13V15M1 8H3M13 8H15M8 7V9M21 16a5 5 0 1 1-10 0a5 5 0 1 1 10 0M16 9V11M16 21V23M9 16H11M21 16H23M16 15V17',
 machines:'M4 3L8 4L13 9L10 12L5 7ZM11 15L17 21Q21 23 21 18L15 12M14 7L16 4L20 3L18 6L20 8L23 6L22 10L18 12M13 10L3 19Q2 22 6 21L15 12',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 off:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
 settings:'M3 6H6M10 6H21M6 4H10V8H6ZM3 12H14M18 12H21M14 10H18V14H14ZM3 18H7M11 18H21M7 16H11V20H7Z',
 home:'M20 12a8 8 0 1 1-16 0a8 8 0 1 1 16 0M12 2V7M12 17V22M2 12H7M17 12H22',
 power:'M14 2L4 14H11L10 22L20 9H13Z',
 speed:'M3 18A10 10 0 1 1 21 18ZM12 14L17 8M3 12H5M12 4V6M19 12H21',
 battery:'M3 6H20V18H3ZM22 10V14M7 10V14M11 10V14M15 10V14',
 go:'M4 21H20L18 16H6ZM10 16L15 8M20 5a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 next:'M4 12H20M13 5L20 12L13 19'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
for(const b of document.querySelectorAll('button[data-do]'))if(b.id!=='aim'&&paths[b.dataset.do])b.insertAdjacentHTML('afterbegin',icon(b.dataset.do))
$('#meters').innerHTML=['power','speed','battery'].map((v,i)=>'<span>'+icon(v)+'<strong>0</strong><em>'+['W','tr/min','J'][i]+'</em></span>').join('')
const meters=document.querySelectorAll('strong')
let s=initial(),migration=false,draw,zoom=1,angle=-.12,drag,project
try{
 const current=localStorage.getItem(key)
 s=restore(JSON.parse(current||localStorage.getItem(oldKey)))
 migration=!current&&s.step>0
}catch{}
const save=()=>{if(migration)return;try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
setInterval(save,3000)
addEventListener('pagehide',save)
function volume(){
 mix(s.muted?0:s.music,s.muted?0:s.fx,stats(s).lit?1:0)
 $('#mute').innerHTML=icon(s.muted?'off':'mute')
 $('#mute').ariaLabel=s.muted?'Activer le son':'Couper le son'
}
volume()
document.addEventListener('pointerdown',()=>unlock('veille.mp3'),{once:true})
function scene(){
 const [n,title,line]=goals[s.step]
 $('#chapter').textContent='Chapitre '+['I','II','III','IV','V','VI','VII','VIII','IX'][n]+' · '+chapters[n]
 $('h1').textContent=title
 $('#story').textContent=line
 $('footer [data-do=board]').disabled=s.step<5
 $('footer [data-do=machines]').disabled=s.step<5
 $('footer [data-do=drive]').disabled=s.step<3
 meters[2].parentElement.hidden=s.step<5
 $('#lights').innerHTML=Array.from({length:Math.max(0,Math.min(4,s.step-21))*24},(_,j)=>'<i style="left:'+(15+(j*47.7)%70)+'%;top:'+(44+(j*19.4)%25)+'%"></i>').join('')
 volume();hud()
}
function hud(){
 const p=stats(s),a=status(s)
 $('#city').style.filter='brightness('+((p.lit?.88:.69)+Math.max(0,s.step-21)*.05)+')'
 mix(s.muted?0:s.music,s.muted?0:s.fx,p.lit?1:0)
 if(dialog.open&&$('#readout')){
  const meter=$('#readout')
  meter.innerHTML=readout(s)
  meter.parentElement.classList.toggle('illuminated',p.lit)
 }
 meters[0].textContent=Math.round(p.demand)+' / '+p.cap
 meters[0].style.color=p.demand>p.cap?'salmon':''
 meters[1].textContent=Math.round(s.rpm)
 meters[2].textContent=Math.floor(s.charge)
 const go=$('#go'),waiting=!a.hint&&!a.ready
 go.disabled=!draw||waiting
 const label=!draw?'Chargement…':a.hint||(waiting?(a.energy?'Batterie en charge…':s.step===8?'La lampe s’allume…':s.step===9?'Éclairage stable…':s.step===12?'Sertissage…':s.step===16?'Évacuation…':s.step>=21&&s.step<=23?'Livraison…':'En mouvement…'):goals[s.step][3])
 if(go.textContent!==label)go.innerHTML=icon(!s.step?'go':a.menu==='board'?'board':a.hint?'drive':'next')+label
 $('#progress').innerHTML=a.target?'<progress max="'+a.target+'" value="'+a.value+'"></progress>'+Math.min(a.target,Math.floor(a.value))+' / '+a.target+' '+a.unit:''
 if(a.target&&[11,12].includes(s.step))$('#progress').insertAdjacentHTML('beforeend',' · '+num(p.torque)+' N·m')
 $('#aim').hidden=!draw||waiting||![0,2,7].includes(s.step)
 $('#aim').ariaLabel=label
}
const btn=(a,t,cls='')=>'<button data-do="'+a+'" class="'+cls+'">'+t+'</button>'
const row=(l,r)=>'<div class="row">'+l+'<b>'+r+'</b></div>'
const num=x=>x.toFixed(1).replace('.',',')
function panel(name){
 let text='',title=''
 const p=stats(s)
 if(name==='welcome'){
  title='Ton atelier a changé'
  text='<p>Le moteur, les pignons et l’électricité ont maintenant chacun leur chapitre. Tu peux reprendre au même endroit ou découvrir les nouvelles étapes depuis le début.</p><p>Ta sauvegarde 2.0 restera disponible dans Réglages.</p>'+btn('restart','Découvrir le nouveau départ','primary')+btn('close','Continuer · '+chapters[goals[s.step][0]])
 }else if(name==='board'){
  title='Tableau électrique'
  text=board(s)
 }else if(name==='steam'){
  title='Vanne de vapeur'
  text='<p>À chaque cran, la vanne laisse passer plus de vapeur. Vise le repère de 30 tr/min.</p>'+
   [15,30,45].map(n=>btn('steam-'+n,['Ralenti','Marche','Pleine vapeur'][n/15-1]+'<b>'+n+' tr/min</b>',s.steam===n?'active':'')).join('')
 }else if(name==='drive'){
  title='Les pignons'
  text=s.step<3?'<p>La transmission sera réglable une fois les deux pignons montés.</p>':
  '<p>'+goals[s.step][2]+'</p><p>Le moteur entraîne la première roue. Plus elle est grande, plus la seconde tourne vite et perd en couple.</p>'+
  pairs.map(({input,output},i)=>{
   const q=stats({...s,ratio:i})
   return btn('ratio-'+i,(i===s.ratio?'✓ ':'')+input+' / '+output+'<b>'+num(q.rpm)+' tr/min</b>'+num(q.torque)+' N·m',s.ratio===i?'active':'')
  }).join('')+(s.step>=20?btn('regulate','Automates · isoler la branche utile'):'')+'<p>Vitesses sous charge · couple disponible · rendement 96 %</p>'+(s.step>=5?btn('machines','Gérer la charge'):'')
 }else if(name==='machines'){
  title='Salle des machines'
  text='<p>'+goals[s.step][2]+'</p>'+row('Puissance demandée',num(p.demand)+' / '+p.cap+' W')+'<p>'+(p.demand>p.cap?'Surcharge. Débraye les machines inutilisées ou renforce le moteur.':'Débraye une machine pour libérer de la puissance.')+'</p>'+
   machines.map((m,i)=>installed(s)[i]?btn('clutch-'+i,m+'<b>'+(s.on[i]?'Embrayée':'À l’arrêt')+'</b>',s.on[i]?'active':''):'').join('')+
   row('Dynamo',num(p.watts)+' W électriques')+(s.level<4&&s.step>=11?btn('upgrade','Moteur +12 W · 100 J'):'')+btn('drive','Choisir les pignons')
 }else if(name==='sync'){
  title='Le point de contact'
  text='<p>Chaque cran décale le secteur bleu de 60°. Les deux marques doivent se toucher entre les roues.</p><div class="discs"><i></i><i style="transform:rotate('+(180+60*s.offset)+'deg)"></i></div>'+row('Décalage',Math.min(s.offset,6-s.offset)*60+'°')+btn('shift','Décaler d’un cran')+btn('close',s.offset?'Observer les roues':'Observer les contacts','primary')
 }else if(name==='journal'){
  title='Journal du mécanicien'
  text=btn('city','État de la cité')+goals.slice(0,s.step+1).reverse().map(([n,t,line],i)=>'<small>'+chapters[n]+'</small><h3>'+t+'</h3><p>'+line+'</p>').join('')
 }else if(name==='city'){
  title='La cité endormie'
  if(s.step===26)title='La cité éveillée'
  text='<div class="vista"></div>'+['Atelier','Monte-charge','Galerie','Automates','Verrières','Quais du ciel','Tour du guet','Cœur'].map((m,i)=>s.step>=[8,10,14,17,21,22,23,24][i]?row(m,s.step>=[10,14,17,20,22,23,24,26][i]?'En service':'En veille'):'').join('')
 }else if(name==='settings'){
  title='Réglages'
  text=['music','fx'].map((v,i)=>'<label class="row">'+['Musique','Mécanismes'][i]+'<input type="range" min="0" max="1" step=".01" data-set="'+v+'" value="'+s[v]+'"></label>').join('')+
  '<p>La Veille · musique originale CC0<br>La partie est enregistrée sur cet appareil.</p>'+btn('update','Mettre à jour')+btn('reset','Recommencer l’histoire')+btn('legacy','Reprendre la sauvegarde 2.0')+'<a href="forge.html">La Grande Forge · V1.2</a><a href="classique.html">Version classique</a>'
 }else if(name==='legacy'){
  title='Reprendre la V2.0'
  text=localStorage.getItem(oldKey)?'<p>La partie actuelle sera remplacée par ton ancienne sauvegarde. La copie originale restera disponible.</p>'+btn('close','Annuler')+btn('recover','Restaurer la partie'):'<p>Aucune ancienne partie sur cet appareil.</p>'
 }else if(name==='reset'){
  title='Effacer cette partie ?'
  text='<p>La progression de cette partie 2.1 sera perdue.</p>'+btn('close','Annuler')+btn('restart','Effacer et recommencer')
 }
 const expanded=dialog.open&&$('article details')?.open
 $('article').className=name==='board'?'electrical':''
 $('article').innerHTML='<h2>'+title+'</h2>'+text
 if(expanded&&$('article details'))$('article details').open=true
 if(!dialog.open){dialog.showModal();dialog.scrollTop=0}
}
dialog.onclose=()=>{resetBoard();if(migration){migration=false;save()}}
dialog.oninput=e=>{s[e.target.dataset.set]=+e.target.value;s.muted=false;volume();save()}
function action(a){
 unlock('veille.mp3')
 const [k,v]=a.split('-')
 sound('click')
 if(k==='go'){
  if($('#go').disabled)return
  const b=status(s)
  if(b.hint)return panel(b.menu)
  if(s.step===26)return panel('journal')
  if(advance(s)){
   sound('buy');if(s.step===1||s.step===14)hiss()
   zoom=1;angle=-.12;scene()
  }
 }else if(k==='close')dialog.close()
 else if(k==='pin'){selectPin(s,v);panel('board')}
 else if(k==='switch'){s.closed=!s.closed;resetBoard();panel('board');if(stats(s).lit)sound('buy')}
 else if(k==='route'){s.route=+v;resetBoard();panel('board')}
 else if(k==='steam'){s.steam=+v;hiss();dialog.close()}
 else if(k==='regulate'){
  s.on=[s.step!==25,false,s.step===22,s.step===23,s.step>=25]
  panel('drive')
 }
 else if(k==='ratio'){s.ratio=+v;dialog.close();sound('step')}
 else if(k==='clutch'){s.on[v]=!s.on[v];panel('machines')}
 else if(k==='shift'){s.offset=(s.offset+1)%6;panel('sync')}
 else if(k==='upgrade'){
  if(s.charge>=100&&s.level<4){s.charge-=100;s.level++;sound('buy');panel('machines')}
  else{sound('fail');$('article button[data-do=upgrade]').textContent='Batterie insuffisante · 100 J requis'}
 }else if(k==='restart'||k==='recover'){s=k==='recover'?restore(JSON.parse(localStorage.getItem(oldKey))):initial();sceneKey='';zoom=1;angle=-.12;dialog.close();scene()}
 else if(k==='mute'){s.muted=!s.muted;volume()}
 else if(k==='home'){zoom=1;angle=-.12}
 else if(k==='plus'||k==='minus')zoom=Math.max(.65,Math.min(1.7,zoom*(k==='plus'?1.15:1/1.15)))
 else if(k==='update')navigator.serviceWorker?.getRegistration().then(async r=>{await r?.update();r?.waiting?.postMessage('activate');setTimeout(()=>location.reload(),600)})
 else panel(k)
 save();hud()
}
document.onclick=e=>{
 const b=e.target.closest('[data-do]')
 if(b)action(b.dataset.do)
 else if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()
}
canvas.onpointerdown=e=>{drag=[e.clientX,angle];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag)angle=drag[1]+(drag[0]-e.clientX)/220}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{
 if(drag&&Math.abs(e.clientX-drag[0])<6&&project){
  const [x,y]=project(-166,15,119)
  const [cx,cy]=project(0,0,0)
  if(Math.abs(e.clientX-cx)>innerWidth*.45||Math.abs(e.clientY-cy)>innerHeight*.32){drag=null;return}
  if(Math.hypot(x-e.clientX,y-e.clientY)<55&&s.step>=3)panel('drive')
  else if(s.step===1)panel('steam')
  else if(s.step>=5)panel('machines')
 }
 drag=null
}
let last=performance.now(),refresh=0,sceneKey=''
function frame(t){
 const dt=Math.max(0,Math.min(1,(t-last)/1000));last=t
 const old=s.turn,press=s.spin[1],before=s.work
 if(!migration)tick(s,dt)
 if(s.step===19&&before!==s.work)sound('buy')
 if(Math.floor(old*6)!==Math.floor(s.turn*6))sound('step')
 if(Math.floor(press)!==Math.floor(s.spin[1]))sound('forge')
 if(Math.floor(old/3)!==Math.floor(s.turn/3))hiss()
 if(t>refresh){hud();refresh=t+150}
 // Keep the simulation running when the bench is obscured or at rest.
 const viewKey=[innerWidth,innerHeight,zoom,angle].join()
 if(project&&(dialog.open||(!s.step&&sceneKey===viewKey))){
  requestAnimationFrame(frame)
  return
 }
 const w=innerWidth,h=innerHeight,mobile=w<=950,short=h<=540
 const bottom=short?h-60:h-(mobile?173:130)
 const top=short?65:Math.max($('main').getBoundingClientRect().bottom+6,h*.34)
 const scale=Math.min(w/(short?840:mobile?545:560),Math.max(135,bottom-top)/314,2.65)
 const cy=(bottom+top)/2+scale*12
 canvas.style.left=short?'13%':'0'
 const projection=draw(s,pairs[s.ratio].ratio,t/1000,w,h,zoom,angle,cy,scale)
 if(projection){project=projection;sceneKey=s.step?'':viewKey}
 if(project&&[0,2,7].includes(s.step)){
  const [x,y]=project(...({0:[0,40,111],2:[-166,14,119],7:[0,48,-139]})[s.step])
  $('#aim').style.left=x+(short?w*.13:0)+'px';$('#aim').style.top=y+'px'
 }
 requestAnimationFrame(frame)
}
scene()
if(migration)panel('welcome')
storyScene(canvas).then(fn=>{draw=fn;requestAnimationFrame(frame)}).catch(e=>{
 console.error(e);$('#story').innerHTML='Chargement 3D impossible. Vérifie WebGL 2 ou ta connexion.'
 $('#go').disabled=false;$('#go').dataset.do='settings';$('#go').textContent='Autres versions'
})
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
