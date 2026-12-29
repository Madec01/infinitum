import {conveyor} from './conveyor.js'
import {names,recipes,points,upgrades} from './content.js'
import {advance,work,change,rate,cap,line,speed,at,ready,buy,demo} from './sim.js'
import {lock,restore,save} from './save.js'
import {svg,pic,$,btn,row,item,select} from './ui.js'
import {draw,icon,hit} from './wheel.js'
import {bench} from './bench.js'
import {sound,mix,unlock} from './audio.js'
const wheel=$('#wheel'),dialog=$('dialog'),body=$('#body'),forge=$('#forge')
const prefs='madec.infinitum.settings'
let cfg={music:.48,effects:.65,mute:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,...JSON.parse(localStorage.getItem(prefs)||'{}')}
let s,real,parent=false,trace=false,lastFlash=-1000,cleanup,screen,selection,angleDraft,install,update,cached=false,noticeTimer,held,drag,paused=false,owner=false,release
const quarter=Math.PI/2
const demoing=()=>Boolean(real)
function settings(){
 localStorage.setItem(prefs,JSON.stringify(cfg))
 mix(cfg.mute?0:cfg.music,cfg.mute?0:cfg.effects,parent?2:s.motor?1:0)
 $('#mute').innerHTML=svg(cfg.mute?'mute':'speaker')
}
function notice(msg){
 let el=$('aside');(dialog.open?dialog:document.body).append(el)
 el.textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.textContent='',3200)
}
function icons(el){el.querySelectorAll('.pic').forEach(c=>icon(c,c.dataset.key))}
function html(q,v){
 const el=$(q)
 if(el._v!==v){el._v=v;el.innerHTML=v;icons(el)}
}
function goal(){
 return !s.motor?'motor':!s.station?'station':!s.press?'press':!s.storage?'storage':!s.parent?'parent':'core'
}
function status(){
 if(parent)return !s.running?'Usine mère en pause':s.stock.energy<3?'Panne · manivelle':s.stock.plate<2?'En attente de plaques':s.stock.core>=cap(s,'core')?'Stock plein':'Réacteur en service'
 const {a,b,c,out}=line(s)
 if(!s.motor&&!s.stats.ingot&&!a)return 'Tournez le fer vers le haut'
 if(s.press&&!s.stock.energy&&out!=='energy')return 'Panne · manivelle gratuite'
 if(!out)return !a?'Pas de gisement au nord':!b?'Outil absent au nord':'Outil incompatible'
 const k=out==='ingot'&&c?'plate':out
 if(s.press&&s.stock.energy<6)return 'Réserve faible · '+s.stock.energy+' énergies'
 return s.mode==='bac'&&s.bins[0]===2&&!c?'Bac plein':s.stock[k]>=cap(s,k)?'Stock plein':names[a]+' → '+names[k]
}
function hud(){
 $('#minus').disabled=!detail&&(!s.parent||parent)
 $('#plus').disabled=detail&&!parent
 const key=parent?'core':s.press?'plate':'ingot',v=s.stock
 const metric=(ic,label,value)=>'<div class="metric">'+ic+'<span>'+label+'</span><div>'+value+'</div></div>'
 html('#metrics',metric(pic(key),names[key]+'s',v[key])+metric(svg('speed'),'Débit net',rate(s,key,0,true)+'<small> /min</small>')+metric(svg('energy'),'Énergie',Math.floor(100*v.energy/cap(s,'energy'))+'<small> %</small>'))
 $('#level').textContent=(real?'Démo · ':'')+(parent?'Usine mère':s.parent?'Usine fille':'Atelier I')+' · '+(parent?'Réacteur':s.mode)
 let state=status()
 $('#status').textContent=state
 $('#status').className=state.includes('→')||state.includes('service')?'':'warn'
 const g=goal(),[k,n]=g==='core'?['core',50]:Object.entries(upgrades[g][1])[0],count=v[k]
 html('#goal',svg(g==='motor'?'motor':'tech')+'<div class="grow">'+row(g==='core'?'Produire 50 cœurs':({motor:'Installer le moteur',station:'Ouvrir le poste Est',press:'Ajouter la presse',storage:'Agrandir le stock',parent:'Compresser l’usine'})[g],'<strong>'+count+' / '+n+'</strong>')+'<progress max="'+n+'" value="'+count+'"></progress></div>'+svg('arrow'))
 const {a,b,c,out}=line(s)
 const recipe=parent?['plate','reactor','core']:[a||'iron',b||'furnace',out==='ingot'&&c?'plate':out||'ingot']
 html('#flow',recipe.map(k=>'<div>'+pic(k)+names[k]+'</div>').join(svg('arrow')))
 html('#turn',svg(parent?'workshop':'turn'))
 html('#forge',svg(parent||s.motor?'energy':'forge')+(parent?'Manivelle':s.motor?'Actionner la manivelle':!out?'Aligner au nord':s.stats.ingot?'Forger un lingot':'Forger mon premier lingot'))
 if(screen==='tech')body.querySelectorAll('[data-buy]').forEach(el=>{
  const id=el.dataset.buy
  el.disabled=!ready(s,id)
  el.textContent=el.disabled?cost(id):id==='parent'?'Prévisualiser la compression':'Installer · '+cost(id)
 })
}
function rings(rs,now){
 return rs.map((r,i)=>{
  let elapsed=r.period-(r.next-s.t)
  let offset=!cfg.reduced&&elapsed>=0&&elapsed<320&&r.period&&s.t>=r.period?r.dir*(1-elapsed/320)**3:0
  return {slots:r.slots,angle:(r.pos-offset)*quarter+(!parent&&drag?.ring===i?drag.delta:0)}
 })
}
function render(now){
 const belt=$('#belt')
 if(belt){
  const k=parent?'core':s.press?'plate':'ingot'
  conveyor(belt,cfg.reduced?.6:Math.min(.99,Math.max(0,(now-lastFlash)/950)),s.stock[k],line(s).out)
  $('#through').textContent=names[k]+' · +'+rate(s,k,1)+' / −'+(-rate(s,k,-1))+' par minute'
 }
 let size=Math.min(1100,Math.round(wheel.clientWidth*(cfg.reduced?1:Math.min(2,devicePixelRatio+0.5))))
 if(!size)return
 if(wheel.width!==size)wheel.width=wheel.height=size
 draw(wheel,rings(parent?s.mother:s.rings,now),{time:now/1000,motor:!!s.motor,stations:parent?[0]:s.stations,trace,reduced:cfg.reduced,flash:cfg.reduced?0:Math.max(0,1-(now-lastFlash)/450),child:parent?rings(s.rings,now):null,selected:selection})
}
function effect(result){
 if(result in names||result==='bin'){
  lastFlash=performance.now();sound('forge')
  let el=$('#gain')
  el.textContent=result==='bin'?'+1 en bac':'+ '+names[result]
  el.getAnimations().forEach(a=>a.cancel())
  el.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:cfg.reduced?'none':'translateY(-28px)'}],{duration:830,fill:'forwards'})
 }else sound('step')
}
let lastFrame=0,lastHUD=0,lastSave=0,monotonic=performance.now()
function sync(){
 const now=Date.now(),mono=performance.now()
 const dt=now<s.date?Math.max(0,Math.floor(mono-monotonic)):now-s.date
 monotonic=mono
 if(dt<=0)return
 s.date=Math.max(now,s.date)
 if(paused||drag)return
 const result=advance(s,Math.min(dt,86400000))
 if(result&&(!parent||result==='core'))effect(result)
}
function persist(){
 if(!owner)return
 try{save(real||s)}catch{notice('Sauvegarde indisponible')}
}
function frame(now){
 if(!owner)return
 if(!document.hidden&&now-lastFrame>=(cfg.reduced?32:15)){
  sync()
  render(now)
  lastFrame=now
  if(now-lastHUD>150){hud();lastHUD=now}
  if(now-lastSave>3000){persist();lastSave=now}
 }
 requestAnimationFrame(frame)
}
function close(){
 if(!owner)return
 cleanup?.();cleanup=null;screen=null;selection=null
 if(paused){s.date=Math.max(s.date,Date.now());paused=false}
 dialog.close();$('aside').textContent='';hud();render(performance.now())
}
function sheet(id,title,content,pause=false){
 cleanup?.();cleanup=null
 screen=id;paused=pause
 $('h2').textContent=title;body.innerHTML=content;icons(body)
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;hud()
}
const cost=id=>Object.entries(upgrades[id][1]).map(([k,n])=>n+' '+names[k].toLowerCase()+'s').join(' + ')
function tech(){
 const list=Object.keys(upgrades).filter(id=>!s[id]&&(s.motor||id==='motor')&&(id!=='bin'||s.press)&&(id!=='parent'||s.storage&&s.press))
 sheet('tech','Améliorations',list.map(id=>item('<b>'+upgrades[id][0]+'</b><p>'+upgrades[id][2]+'</p><button class="primary" data-buy="'+id+'"></button>')).join('')+
 (s.parent?btn('mother','Usine mère'):'')+btn('workshop','Configurer l’atelier')+btn('demo',real?'Quitter la démo':'Essayer la compression en démo'))
}
function route(){
 trace=true
 sheet('route','Trajet de production','<canvas id="belt" width="720" height="290" style="width:100%;background:#0d1620;border-radius:12px"></canvas><b id="through"></b><p>Le piston suit les passages utiles. La pile représente jusqu’à sept unités en réserve.</p>'+btn('close','Voir le trajet sur les anneaux','primary')+btn('trace','Masquer le trajet'))
}
function stock(){
 sheet('stock','Stocks et flux','<p>Entrées et sorties sur les 60 dernières secondes. Touchez le débit pour actualiser.</p>'+Object.keys(s.stock).map(k=>row(pic(k)+'<div class="grow">'+names[k]+' · '+s.stock[k]+' / '+cap(s,k)+'</div>',btn('stock','+'+rate(s,k,1)+' / −'+(-rate(s,k,-1))))).join('')+btn('trace',trace?'Masquer le trajet':'Suivre le trajet au nord')+btn('workshop','Régler la production'))
}
function workshop(){
 const r=s.rings
 sheet('workshop','Atelier',s.parent?btn('mother',parent?'Réouvrir la fille':'Revenir à la mère','active'):'')
 if(parent){mother();return}
 body.innerHTML+=item('<b>Postes · priorité de haut en bas</b>'+s.stations.map(p=>row(points[p]+' · '+(line(s,p).blocked?'suspendu':names[line(s,p).out]||'à vide')+(s.bin?' · bac '+s.bins[p]+'/2':''),s.stations[0]===p?'<strong>Priorité 1</strong>':btn('priority-'+p,'↑ Priorité'))).join('')+(s.station?btn('off',s.off?'Relancer Est':'Débrayer Est'):'')+(s.bin?btn('mode','Mode '+s.mode+' · changer'):'')+'<p>Passages utiles · '+s.useful+' / '+s.attempts+'</p>')+
 r.map((ring,i)=>item(row('<b>'+['Extraction','Transformation','Assemblage'][i]+'</b>',btn('edit-'+i+'-'+at(ring),'Régler'))+row(...[ring.slots.map((k,j)=>btn('edit-'+i+'-'+j,k?pic(k):'+',at(ring)===j?'active':'')).join(''),'']))).join('')+
 (s.motor?btn('link',s.link?'Découpler les anneaux':'Coupler extraction et outil')+btn('power','Réseau et recherche'):'')+(s.auto?btn('auto','Contrôleur'):'')+btn('help','Guide des recettes')+btn('demo',real?'Quitter la démo':'Démo · compression')
 icons(body)
}
function edit(i,j,delta=0){
 selection=[i,j]
 const r=s.rings[i],keys=[Object.keys(recipes),['furnace','saw','wiremill','generator'],['press']][i]
 const options=Object.fromEntries(keys.map(k=>[k,names[k]]))
 angleDraft=(r.pos+delta+4)%4
 sheet('edit',['Gisement','Outil','Assemblage'][i],
 row('Secteur '+(j+1),select('slot',{'':'Vide',...options},r.slots[j]||''))+
 row('Position',select('pos',points,(angleDraft+j)%4))+
 (s.motor?row('Temps par cran',select('speed',{0:'Fixe',1000:'1 s',1500:'1,5 s',2000:'2 s',3000:'3 s',4000:'4 s'},r.period))+row('Sens',select('dir',{1:'Horaire','-1':'Antihoraire'},r.dir)):'')+
 '<div class="item" id="forecast"></div>'+btn('apply','Appliquer','primary')+btn('close','Annuler'),true)
 body.onchange=forecast;forecast()
}
function forecast(){
 if(screen!=='edit')return
 const x=structuredClone(s),[i,j]=selection,r=x.rings[i]
 r.slots[j]=$('#slot').value||null
 r.pos=(Number($('#pos').value)-j+4)%4
 if(x.motor){
  if(i===1&&(+$('#speed').value!==r.period||+$('#dir').value!==r.dir))x.link=false
  r.dir=+$('#dir').value
  if(+$('#speed').value!==r.period||i===0&&x.link)speed(x,i,+$('#speed').value)
 }
 const test=structuredClone(x)
 test.history=[]
 advance(test,60000)
 const l=line(x)
 $('#forecast').innerHTML='<b>Au nord · '+(names[l.a]||'vide')+' + '+(names[l.b]||'vide')+'</b><p>'+(x.motor?'Sur 1 min · '+Object.keys(x.stock).filter(k=>rate(test,k)>0).map(k=>'+'+rate(test,k)+' '+names[k]).join(' · '):'Par appui · '+(names[l.out]||'aucune sortie'))+'</p>'
 return x
}
function power(){
 sheet('power','Réseau électrique',item('Réserve · '+s.stock.energy+' / '+cap(s,'energy')+'<p>Le moteur initial est autonome. L’Est coûte 1 énergie par passage utile. La presse ajoute 1 par poste. Le générateur fournit 35 sans frais. La manivelle rend 5 par geste.</p>')+
 item('Recherche · '+s.stock.science+' / 30<p>En mode recherche, chaque cran prélève 2 énergies après les postes pour 1 point. En mode réserve, l’excédent charge la batterie.</p>'+btn('focus',s.focus==='motor'?'Alimenter la recherche':'Recharger en priorité'))+btn('crank','Manivelle · +5 énergie')+btn('workshop','Postes et priorités'))
}
function controller(){
 let r=s.rule
 sheet('auto','Contrôleur nord',row('Capteur',select('metric',{plate:'Plaques',ingot:'Lingots',wire:'Fils'},r.metric))+
 row('Sous ce seuil → fer','<input type="number" id="low" value="'+r.low+'">')+row('Au-dessus → cuivre','<input type="number" id="high" value="'+r.high+'">')+
 '<p>À chaque passage, le contrôleur remplace le gisement et l’outil au nord. Entre les seuils, il conserve le réglage. Dernière action à '+r.last+'</p>'+
 row('Activer','<input type="checkbox" id="enabled" '+(r.enabled?'checked':'')+'>')+row('Couper Est sous 15 %','<input type="checkbox" id="safe" '+(r.safe?'checked':'')+'>')+btn('rules','Appliquer','primary'))
}
function mother(){
 sheet('mother','Usine mère',item('<b>Module · Fonderie I</b><p>Entrées de la fille · gisements locaux et réseau partagé. Sortie · '+rate(s,'plate',1)+' plaques/min. Réserve · '+s.stock.plate+' / '+cap(s,'plate')+'.</p>')+
 item('<b>Réacteur · '+s.stock.core+' cœurs</b><p>2 plaques + 3 énergies tous les 4 s. Débit réel · '+rate(s,'core',1)+' cœurs/min.</p>'+btn('run',s.running?'Débrayer':'Démarrer'))+
 item('<b>Défis</b><p>Cadence · '+rate(s,'core',1)+' / 15 cœurs par minute<br>Rendement · '+Math.round(100*s.useful/Math.max(1,s.attempts))+' % de passages utiles, cible 90 %<br>Compacité · produire 10 cœurs/min avec 6 secteurs occupés ou moins. Actuels · '+s.rings.flatMap(r=>r.slots).filter(Boolean).length+'</p>')+
 btn('mother','Réouvrir l’usine fille','primary')+btn('demo',real?'Quitter la démo':'Démo isolée'))
}
function zoom(to){
 if(!s.parent)return tech()
 close()
 if(to&&!cfg.reduced){
 const ghost=document.createElement('canvas');ghost.width=ghost.height=wheel.width;ghost.getContext('2d').drawImage(wheel,0,0);ghost.style.cssText='position:absolute;width:'+wheel.clientWidth+'px;pointer-events:none;z-index:2';wheel.after(ghost);ghost.animate([{transform:'scale(1)'},{transform:'translateY(-36%) scale(.1)'}],{duration:680,easing:'ease-in-out',fill:'forwards'}).finished.then(()=>ghost.remove())
 wheel.animate([{opacity:0,transform:'scale(2)'},{opacity:1,transform:'scale(1)'}],680)
 }
 if(!to&&!cfg.reduced)wheel.animate([{transform:'scale(.3)'},{transform:'scale(1)'}],{duration:420,easing:'ease-in-out'})

 parent=to;detail=false;wheel.style.transform='none';settings();sound('zoom');hud()
}
function help(){
 sheet('help','Guide de l’atelier','<p>Tournez la couronne avec le doigt ou la flèche circulaire. Alignez le fer et le four sous la pointe dorée. Maintenez ensuite le bouton de forge pour répéter.</p>'+
 Object.entries(recipes).map(([k,[b,c]])=>row(pic(k)+names[k],names[b]+' → '+names[c])).join('')+
 '<p>Touchez un secteur pour le remplir gratuitement. Le moteur avance de 90° toutes les 2 s. Un four fixe et un seul fer donnent donc 1 lingot en 8 s. Ajoutez du fer, ou ouvrez le poste Est et installez-y un four.</p>'+
 '<p>Pour conserver des lingots, décalez la presse. Pour charger le réseau, couplez les deux premiers anneaux et réservez une paire au charbon. Lancez la recherche dans Réseau électrique. La compression exige 600 plaques et 30 points.</p>'+
 '<p>Clavier · flèches pour tourner, espace pour forger, A pour l’atelier, + et − pour changer d’échelle. Le pincement navigue entre les usines après compression.</p>'+btn('workshop','Atelier')+btn('bench','Banc d’essai'))
}
function options(){
 sheet('settings','Réglages',
 ['music','effects'].map((k,i)=>row(i?'Effets':'Musique','<input id="'+k+'" type="range" min="0" max="1" step=".01" value="'+cfg[k]+'">')).join('')+
 row('Mouvements réduits','<input type="checkbox" id="reduced" '+(cfg.reduced?'checked':'')+'>')+
 btn('help','Comment jouer')+btn('demo',real?'Quitter la démo':'Démo · compression')+
 item('<b>'+(cached?'Prêt hors connexion':'Cache en préparation')+'</b><p>Android · dans Chrome, ouvrez le menu ⋮ puis « Ajouter à l’écran d’accueil » et « Installer ».</p>'+(install?btn('install','Installer'):'')+(update?btn('update','Sauvegarder et mettre à jour'):'')+'<small>INFINITUM 1.0.0 · MaDeC Games<br>Musique · L’Échappement, créée avec Sound</small>'))
 for(let k of ['music','effects','reduced'])$('#'+k).oninput=e=>{
  cfg[k]=k==='reduced'?e.target.checked:+e.target.value
  if(k!=='reduced')cfg.mute=false
  settings();render(performance.now())
 }
}
function command(str){
 if(!owner)return
 const [cmd,i,j]=str.split('-')
 sound('click')
 s.log.push([s.t,str]);if(s.log.length>50)s.log.shift()
 switch(cmd){
 case 'edit':edit(+i,+j);break
 case 'apply':s=forecast();s.log.push([s.t,'réglage',selection,structuredClone(s.rings[selection[0]])]);close();break
 case 'workshop':workshop();break
 case 'help':help();break
 case 'tech':tech();break
 case 'stock':stock();break
 case 'settings':options();break
 case 'close':close();break
 case 'bench':sheet('bench','Banc d’essai','');cleanup=bench(body);break
 case 'priority':s.stations=[+i,...s.stations.filter(p=>p!==+i)];workshop();break
 case 'mode':s.mode=s.mode==='bac'?'direct':'bac';workshop();break
 case 'off':s.off=!s.off;workshop();break
 case 'link':s.link=!s.link;if(s.link)speed(s,0,s.rings[0].period);workshop();break
 case 'trace':if(trace){trace=false;close()}else route();break
 case 'power':power();break
 case 'focus':s.focus=s.focus==='motor'?'science':'motor';power();break
 case 'crank':change(s,'energy',5);power();break
 case 'auto':controller();break
 case 'rules':{
  let low=+$('#low').value,high=+$('#high').value
  if(!(low>=0&&high>low&&high<=1000))return notice('Vérifiez les seuils de 0 à 1 000')
  Object.assign(s.rule,{metric:$('#metric').value,low,high,enabled:$('#enabled').checked,safe:$('#safe').checked});close();break
 }
 case 'demo':
  detail=false;wheel.style.transform='none';if(real){s=real;real=null;sync();parent=!!s.parent;close()}
  else{real=s;s=demo();parent=false;tech()}
  settings();break
 case 'compress':purchase('parent',true);break
 case 'mother':zoom(!parent);break
 case 'run':s.running=!s.running;mother();break
 case 'install':install?.prompt();install=null;close();break
 case 'update':persist();update?.postMessage('activate');break
 }
 persist();hud()
}
function purchase(id,confirmed=false){
 if(id==='parent'&&!confirmed){
  sheet('confirm','Compresser l’usine',item('Coût · '+cost(id)+'<p>La fille reste accessible. Ses '+rate(s,'plate',1)+' plaques/min peuvent alimenter jusqu’à '+Math.min(15,rate(s,'plate',1)/2)+' cœurs/min à débit constant. Le réacteur consomme 2 plaques et 3 énergies par cœur. Réserve après compression · '+(s.stock.plate-600)+' plaques.</p>')+btn('compress','Confirmer la compression','primary')+btn('close','Annuler'),true)
 }else if(buy(s,id)){
  close();settings();sound('buy')
  if(id==='parent')zoom(true)
  else notice(upgrades[id][0]+' installé'+(id==='motor'?' · 1 cran / 2 s':''))
  persist()
 }else tech()
}
function turn(dir){
 if(parent)return zoom(false)
 let r=s.rings[0];r.pos=(r.pos+dir+4)%4;sound('step');hud();render(performance.now())
}
function action(){
 if(!owner||dialog.open)return
 if(s.motor){change(s,'energy',5);if(parent){sound('step');notice('Énergie · '+s.stock.energy);return}}
 if(!s.motor&&!line(s).out){
  for(const [i,k] of ['iron','furnace'].entries()){
   const r=s.rings[i],j=r.slots.indexOf(k)
   if(j===-1)r.slots[at(r)]=k
   else r.pos=(4-j)%4
  }
  sound('step')
 }else{
  let result=work(s,0,true)
  if(!(result in names)&&result!=='bin')notice(s.motor?'Manivelle · +5 énergie':result)
  effect(result)
 }
 hud();render(performance.now())
}
function stop(){clearInterval(held);held=null}
function hold(){
 if(held||!owner)return
 const repeat=s.stats.ingot
 action()
 if(repeat||s.motor)held=setInterval(action,380)
}
function init(){
 $('header [data-do]').innerHTML=svg('settings')
 $('nav').innerHTML=['workshop','stock','tech','bench'].map((k,i)=>btn(k,svg(k)+['Atelier','Stocks','Progrès','Essais'][i])).join('')
 document.addEventListener('pointerdown',unlock,{once:true})
 document.addEventListener('click',e=>{
  let d=e.target.closest('button')?.dataset
  if(d?.do)command(d.do)
  if(d?.buy)purchase(d.buy)
 })
 $('#mute').onclick=()=>{cfg.mute=!cfg.mute;settings();sound('click')}
 $('#close').onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onclick=e=>{if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)close()}
 $('#goal').onclick=()=>s.parent?parent?mother():zoom(true):ready(s,goal())?purchase(goal()):tech()
 $('#turn').onclick=()=>turn(1)
 $('#minus').onclick=()=>scale(false)
 $('#plus').onclick=()=>scale(true)
 $('#status').onclick=()=>parent?mother():s.motor?power():help()
 $('#metrics').onclick=stock
 forge.onpointerdown=e=>{forge.setPointerCapture(e.pointerId);hold()}
 forge.onclick=e=>{if(!e.detail)action()}
 forge.onlostpointercapture=stop
 window.addEventListener('pointerup',stop);window.addEventListener('pointercancel',stop)
 window.onblur=stop
 document.onkeydown=e=>{
  if(dialog.open||!owner)return
  unlock()
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)hold()}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')turn(e.key==='ArrowRight'?1:-1)
  if(e.key==='a')workshop()
  if(e.key==='+')$('#plus').click()
  if(e.key==='-')$('#minus').click()
 }
 document.onkeyup=stop
}
const pointers=new Map()
function point(e){
 const b=wheel.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
 return {x,y,a:Math.atan2(x-.5,.5-y)}
}
function distance(){
 const [a,b]=pointers.values()
 return Math.hypot(a.x-b.x,a.y-b.y)
}
let pinch,detail=false
function scale(up){
 if(!up&&detail){detail=false;wheel.style.transform='none';return}
 if(s.parent&&parent&&up)return zoom(false)
 if(s.parent&&!parent&&!up)return zoom(true)
 detail=up;wheel.style.transform=up?'scale(1.38)':'none';wheel.style.transformOrigin='center 18%'
}
wheel.onpointerdown=e=>{
 wheel.setPointerCapture(e.pointerId)
 const p=point(e);pointers.set(e.pointerId,p)
 if(pointers.size===2){drag=null;pinch=distance();return}
 drag={ring:hit(p.x,p.y,s.rings.length),a:p.a,delta:0}
}
wheel.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 const p=point(e);pointers.set(e.pointerId,p)
 if(drag)drag.delta=Math.atan2(Math.sin(p.a-drag.a),Math.cos(p.a-drag.a))
}
wheel.onpointerup=e=>{
 if(pointers.size===2&&Math.abs(distance()-pinch)>.09)scale(distance()>pinch)
 pointers.delete(e.pointerId)
 if(!drag)return
 const {ring:i,a,delta}=drag;drag=null
 if(parent)return mother()
 if(i<0)return workshop()
 edit(i,(Math.round(a/quarter)-s.rings[i].pos+8)%4,Math.round(delta/quarter))
}
wheel.onpointercancel=()=>{pointers.clear();drag=null}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e})
if('serviceWorker' in navigator){
 let controlled=!!navigator.serviceWorker.controller
 navigator.serviceWorker.register('./sw.js').then(reg=>{
  function check(){if(reg.waiting&&controlled){update=reg.waiting;notice('Mise à jour disponible dans Réglages')}}
  check();reg.onupdatefound=()=>{reg.installing.onstatechange=check}
  navigator.serviceWorker.ready.then(()=>{cached=true;if(screen==='settings')options()})
 })
 navigator.serviceWorker.oncontrollerchange=()=>{if(controlled)location.reload();controlled=true}
}
init()
function begin(){
 lock(ok=>{
  const data=restore();s=data.s;owner=ok;parent=!!s.parent
  settings();hud();render(performance.now())
  if(!ok){
   sheet('locked','Partie déjà ouverte','<p>Fermez l’autre onglet avant de reprendre cette partie.</p>'+btn('retry','Reprendre'))
   body.querySelector('button').onclick=()=>location.reload()
   return
  }
  if(data.dt<0){notice('Horloge reculée · aucun gain hors ligne')}
  else if(data.dt>10000){
   const gains=Object.keys(s.stock).filter(k=>s.stock[k]>data.before[k]).map(k=>'+'+(s.stock[k]-data.before[k])+' '+names[k])
   notice(gains.join(' · ')||(!s.motor?'Moteur absent':status()))
  }
  persist();requestAnimationFrame(frame)
  return new Promise(r=>release=r)
 })
}
document.onvisibilitychange=()=>{if(owner){stop();sync();persist()}}
window.onpagehide=()=>{stop();persist();owner=false;release?.()}
window.onpageshow=e=>{if(e.persisted)location.reload()}
begin()
