import {world} from './world.js'
import {pic} from './stock-icons.js'
import {svg,$,row} from './ui.js'
import {mix,sound,unlock} from './audio.js'
import {save,acquire,restore,catchup} from './archive.js'
import {panel,preview} from './pinions.js'
import {transmission,power,rate,era,sites,machines,drives,labels,transact,can,cost,projectCost,projects,discoveries,showcase} from './factory.js'
const dialog=$('dialog'),body=$('main'),prefKey='madec.isles.settings'
const prefs={music:.48,fx:.65,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,...JSON.parse(localStorage.getItem(prefKey)||'{}')}
let s,real,index=0,owner=false,release,tab='',stack=[],toastTimer,install,update,cached=false,prev=0,painted=0,lastSave=0
const icons={
 guide:'M3 4Q8 2 12 5Q16 2 21 4V20Q16 18 12 21Q8 18 3 20Z M12 5v16',
 build:'M14 5l5 5M8 3l3-1 6 1 5 5-4 4-5-5L3 21l-2-2L12 6z',
 map:'M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3z M8 2v17M16 5v17',
 science:'M8 3h8m-6 0v7L3 20q0 1 2 1h14q2 0 2-1l-7-10V3M7 15h10m-6 2h1',
 ship:'M3 9a9 6 0 1 1 18 0A9 6 0 1 1 3 9M9 15v4h6v-4M2 7v5M12 3q-6 6 0 12m0-12q6 6 0 12',
 box:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M8 4l9 5'
}
const ico=k=>icons[k]?'<svg viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>':svg(k)
const btn=(a,t,cls='')=>'<button data-act="'+a+'" class="'+cls+'">'+t+'</button>'
const card=t=>'<section class="card">'+t+'</section>'
const desc=t=>'<p>'+t+'</p>'
const bold=t=>'<b>'+t+'</b>'
const fmt=n=>n.toLocaleString('fr-FR',{notation:n>=10000?'compact':'standard',maximumFractionDigits:1})
const current=()=>s.poles[index]
const has=id=>s.poles.some(p=>p.id===id)
const placeName=['Centre','Est','Ouest','Nord-ouest','Nord-est','Sud-est','Sud-ouest']
const side=['Haut droit','Bas droit','Haut gauche','Bas gauche']
const empty=()=>current().parts.findIndex(v=>!v)
const bill=items=>Object.entries(items).map(([k,n])=>pic(k)+fmt(n)).join(' ')
function purchase(action,items,title='Installer'){
 return '<button class="primary" data-act="'+action+'" data-cost=\''+JSON.stringify(items)+'\'>'+title+' '+bill(items)+'</button>'
}
function set(selector,html){
 let el=$(selector)
 if(el._old===html)return
 el.innerHTML=html;el._old=html
}
function message(t){
 let box=$('#toasts')
 ;(dialog.open?dialog:document.body).append(box)
 box.textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.textContent='',3300)
}
function audio(){
 localStorage.setItem(prefKey,JSON.stringify(prefs))
 mix(prefs.mute?0:prefs.music,prefs.mute?0:prefs.fx,era(s))
 set('#sound',svg(prefs.mute?'mute':'speaker'))
}
const scene=world($('#world'),(p,key)=>{
 if(!owner)return
 if(p!==current()||key==='focus')focus(s.poles.indexOf(p))
 else open(key)
})
function focus(i){
 index=i;scene.focus(current().place);close();sound('zoom');hud()
}
function goal(){
 const p=current(),a=power(s,p)
 if(p.off)return ['engine','Moteur débrayé · Reprendre']
 if(a.load>1)return ['engine','Surcharge · Renforcer le moteur']
 if(p.hot)return ['build','Surchauffe · Ajouter un ventilateur']
 if(p.id==='lab'&&(s.stock.plate<2||s.stock.wire<3))return ['stocks','En attente de 2 plaques et 3 fils']
 if(p.id==='cosmos')return ['project','Réacteur · 8 plaques, 1 robot et 3 charges']
 if(p.speed===1)return ['gear',s.stock.ingot<3&&p.id==='forge'?'Chaque contact produit 2 lingots':'Accélérer pour 3 lingots']
 if(p.id==='forge'&&!p.parts.some(v=>v?.type==='press'))return [!p.parts[0]?'part:0':!p.parts[1]?'part:1':'build','Installer une presse · 12 lingots']
 if(p.slots===1)return ['gear','Doubler les secteurs · 10 lingots']
 if(!has('cable'))return ['place:cable','Câblerie · 12 plaques et 30 lingots']
 if(s.projects<3)return ['project',projects[s.projects][0]+' · Étape '+(s.stage+1)+'/4']
 if(!has('cosmos'))return ['place:cosmos','Compresser l’usine']
 return ['project',projects[s.projects]?.[0]||'Civilisation stellaire']
}
function hud(){
 const p=current(),a=power(s,p),k=sites[p.id][3]
 const keys=[...new Set(['ingot','plate',k,'wire',era(s)===2?'star':'energy'])]
 set('#inventory',keys.slice(0,innerWidth<700?3:innerWidth<980?3:5).map(key=>'<span class="stat">'+pic(key)+fmt(s.stock[key])+'</span>').join('')+ico('box'))
 set('#rate',pic(k)+'+'+fmt(rate(s,p))+' / min')
 set('#gearbox-link','Pignons<small>'+transmission(p.ratio).input+' / '+transmission(p.ratio).output+' dents</small>')
 set('#name',(real?'Démo · ':'')+sites[p.id][0]+' · '+Math.round(a.rpm)+' tr/min')
 set('#hint',goal()[1])
 const color=a.load>1?'bad':''
 set('#engine',row('<b>Moteur '+p.motor+'</b>','<small class="'+color+'">'+fmt(a.demand)+'/'+a.supply+' kW</small>')+
 '<div class="'+color+'"><progress max="'+a.supply+'" value="'+a.demand+'"></progress></div>'+
 row('<small class="'+(p.heat>85?'bad':'')+'">'+Math.round(p.heat)+' °C</small>','<small>'+(p.off?'Arrêt':a.load>1?'Surcharge':Math.round(100*a.load)+' %')+'</small>'))
 set('#accelerate',p.speed===12?'Vitesse max.':'Accélérer<small>'+bill(cost(p,'speed'))+'</small>')
 $('#accelerate').disabled=p.speed===12
 set('#boost',svg('energy')+(p.boost?Math.ceil(p.boost/10)+' s':p.charge>=100?'Turbo':Math.floor(p.charge)+' %'))
 if(dialog.open){
  if(tab.startsWith('pinions'))preview(s,p,prefs.reduced)
  for(const el of body.querySelectorAll('[data-cost]'))el.disabled=!can(s,JSON.parse(el.dataset.cost))
  for(const el of body.querySelectorAll('[data-count]'))el.textContent=fmt(s.stock[el.dataset.count])
  if($('#rpm'))$('#rpm').textContent=Math.round(a.rpm)+' tr/min · '+Math.round(p.heat)+' °C'
 }
}
function close(){tab='';stack=[];dialog.close();$('#toasts').textContent=''}
function page(title,html,keep=false){
 const scroll=keep?dialog.scrollTop:0
 $('h2').textContent=title
 $('#back').hidden=!stack.length
 body.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=scroll;hud()
}
function open(id,replace=false){
 if(tab&&tab!==id&&!replace)stack.push(tab)
 const keep=tab===id;tab=id
 const [key,arg]=id.split(':'),p=current(),a=power(s,p),def=sites[p.id]
 const show=(title,html)=>page(title,html,keep)
 const counts=keys=>row(...[keys.map(k=>'<span>'+pic(k)+' <b data-count="'+k+'">'+fmt(s.stock[k])+'</b></span>').join(''),''])
 switch(key){
 case 'pinions':show('Pignons de transmission',panel(p,arg?+arg:p.ratio));break
 case 'gear':
  show('Transmission',card(row(pic(def[1])+bold(labels[def[1]])+' + '+pic(def[2]),'→ '+pic(def[3])+labels[def[3]])+desc(def[5])+'<em id="rpm"></em>'+desc(p.slots+' secteur(s) actif(s) par roue. '+Math.round(a.rpm*p.slots)+' contacts principaux par minute.'))+
  counts(['ingot','plate'])+(p.speed<12?purchase('speed',cost(p,'speed'),'Accélérer'):'')+
  (p.slots<4?purchase('slots',cost(p,'slots'),'Passer à '+p.slots*2+' secteurs'):'')+
  btn('pinions','Pignons · '+transmission(p.ratio).input+' / '+transmission(p.ratio).output+' dents')+btn('engine','Régler le moteur'));break
 case 'engine':
  show('Moteur · niveau '+p.motor,card(row(bold(drives[p.drive][0]),'<em id="rpm"></em>')+desc('Demande de '+fmt(a.demand)+' kW pour '+a.supply+' kW disponibles. '+(a.load>1?'Les roues ralentissent de '+Math.round(100-100/a.load)+' %.':'La transmission tourne à plein régime.'))+desc('Au-delà de 85 °C la vitesse baisse de 45 %. Le turbo multiplie la vitesse par 2,5 pendant 8 secondes puis se recharge en 40 secondes.'))+
  counts(['ingot','energy','seed'])+(p.motor<12?purchase('motor',cost(p,'motor'),'Ajouter 5 kW'):'')+btn('clutch',p.off?'Réembrayer':'Débrayer ce pôle')+btn('pinions','Changer de pignons')+btn('gear','Secteurs et cadence')+
  Object.entries(drives).map(([id,[name,kw,c,info]])=>card(row(bold(name),kw?'+'+kw+' kW':'Base')+desc(info)+(p.drive===id?'<em>Installé</em>':p.unlocked.includes(id)?btn('drive:'+id,'Sélectionner'):purchase('drive:'+id,c)))).join(''));break
 case 'build':
  show('Construire',desc('Choisis un emplacement sur ce pôle. Chaque machine active demande de la puissance.')+
   p.parts.map((v,i)=>btn('part:'+i,side[i]+' · '+(v?machines[v.type][0]+(v.on?'':' (arrêt)'):'+ Ajouter'))).join('')+btn('map','Construire un autre pôle','primary')+btn('project','Grands chantiers'));break
 case 'part':{
  const v=p.parts[+arg]
  if(v){const [title,kw,c,info]=machines[v.type]
   show(title,desc(info)+desc('Charge · '+kw+' kW')+btn('toggle:'+arg,v.on?'Débrayer':'Embrayer','primary')+btn('remove:'+arg,'Démonter et récupérer '+bill(c)));break}
  show(side[+arg],counts(['ingot','plate','wire'])+Object.entries(machines).filter(([id])=>id!=='press'||p.id==='forge'&&+arg<2).map(([id,[name,kw,c,info]])=>card(row(bold(name),'+'+kw+' kW')+desc(info)+purchase('partBuy:'+arg+':'+id,c))).join(''));break
 }
 case 'map':
  show('Complexe industriel',btn('overview','Voir tous les ateliers','primary')+s.poles.map((q,i)=>btn('focus:'+i,pic(sites[q.id][3])+sites[q.id][0]+' · '+placeName[q.place],i===index?'selected':'')).join('')+
  Object.entries(sites).filter(([id])=>!has(id)).map(([id,[name,,,k,c,info]])=>card(row(bold(name),pic(k))+desc(info)+(id==='cosmos'&&s.projects<3?btn('project','Terminer le dirigeable'):btn('place:'+id,(id==='cosmos'?'Compresser':'Bâtir')+' '+bill(c))))).join(''));break
 case 'place':{
  const [name,,,,c]=sites[arg]
  show(name,desc('Choisis une position libre. Le convoyeur rejoint la fonderie et livre un lot toutes les 3 secondes.')+counts(Object.keys(c))+
  (arg==='cosmos'?desc('La fonderie reste modifiable dans la carte. Le module produit au maximum 15 étoiles/min au démarrage et consomme 8 plaques, 1 robot et 3 charges par étoile.'):'')+
  placeName.map((n,i)=>s.poles.some(q=>q.place===i)?'':purchase('pole:'+arg+':'+i,c,n)).join(''));break
 }
 case 'stocks':
  show('Entrepôt',desc('Les débits indiquent la production des 60 dernières secondes. Les convoyeurs acheminent les lots des autres ateliers toutes les 3 secondes.')+Object.keys(s.stock).map(k=>row(pic(k)+labels[k],'<b data-count="'+k+'"></b>')).join('')+
  s.poles.map(q=>desc(sites[q.id][0]+' · '+rate(s,q)+'/min'+(q.place?' · '+q.buffer+' en attente, '+q.transit+' en transit':''))).join('')+btn('map','Explorer les pôles'));break
 case 'research':
  show('Recherche',desc('Réunis les composants pour améliorer tous les pôles. La centrifugeuse extrait des cristaux à 40 tr/min.')+counts(['wire','energy','crystal'])+
   discoveries.map(([name,c,info],i)=>card(bold(name)+desc(info)+(s.tech.includes(i)?'<em>Acquis</em>':purchase('research:'+i,c,'Étudier')))).join('')+btn('engine','Découvrir les moteurs'));break
 case 'project':
  show('Grands chantiers',btn('reserve',s.reserve?'Priorité aux chantiers ✓':'Priorité aux machines')+desc(s.reserve?'Les machines laissent en stock de quoi payer la prochaine livraison.':'Les machines peuvent utiliser tout le stock.')+projects.map(([title,c,info],i)=>card(row(bold(title),i<s.projects?'Terminé':i===s.projects?s.stage+' / 4':'À venir')+desc(info)+(i===s.projects?counts(Object.keys(c))+purchase('deliver',projectCost(s),'Livrer'):''))).join('')+btn('map','Voir l’archipel'));break
 case 'help':
  show('Premiers pas',card(bold('1 · Observer')+desc('Les deux roues tournent seules. Quand le minerai et le four se rencontrent, deux lingots apparaissent. Achète une accélération dès le deuxième contact.'))+
  card(bold('2 · Agrandir')+desc('Touche un + à droite du four et construis une presse. Touche les engrenages pour doubler les secteurs. Trois contacts simultanés déclenchent une résonance ×2 pendant cinq secondes.'))+
  card(bold('3 · Équilibrer')+desc('En surcharge, touche le moteur pour augmenter la puissance. Débraye une machine ou réduis le rapport pour limiter la chaleur.'))+
  card(bold('4 · Explorer')+desc('Glisse et pince la carte. Le bouton à deux losanges incline la caméra. Bâtis la câblerie puis les autres ateliers et termine le dirigeable pour compresser ton usine. Au clavier, utilise +, −, espace pour le turbo et Entrée pour accélérer.'))+
  btn('demo',real?'Quitter la démo':'Essayer la compression en démo','primary'));break
 case 'settings':
  show('Réglages',btn('help','Comment jouer')+btn('demo',real?'Reprendre ma partie':'Démo · compression','primary')+
  ['music','fx'].map((k,i)=>row(i?'Effets':'Musique','<input type="range" min="0" max="1" step=".01" id="'+k+'" value="'+prefs[k]+'">')).join('')+
  row('Mode allégé · mouvements réduits','<input type="checkbox" id="reduced" '+(prefs.reduced?'checked':'')+'>')+
  card(bold(cached?'Prêt hors connexion':'Cache en préparation')+desc('Dans Chrome sur Android, ouvre ⋮ puis « Ajouter à l’écran d’accueil ».')+(install?btn('install','Installer'):'')+(update?btn('update','Mettre à jour'):'')+
  '<a href="./classique.html">Mode classique · ancienne partie</a><small>INFINITUM · La Grande Forge 1.2<br>MaDeC Games · Musique originale avec Sound</small>'))
  for(const k of ['music','fx','reduced'])$('#'+k).oninput=e=>{prefs[k]=k==='reduced'?e.target.checked:+e.target.value;if(k!=='reduced')prefs.mute=false;audio()};break
 }
}
function persist(){
 if(!owner)return
 try{save(real||s)}catch{message('Sauvegarde indisponible')}
}
function act(action){
 if(action==='retry')return location.reload()
 if(!owner)return
 const [op,key,slot]=action.split(':'),p=current()
 sound('click')
 switch(op){
 case 'close':close();return
 case 'back':if(stack.length)open(stack.pop(),true);else close();return
 case 'mute':prefs.mute=!prefs.mute;audio();return
 case 'try':open('pinions:'+key,true);return
 case 'goal':open(goal()[0]);return
 case 'in':case 'out':scene.zoom(op==='in'?1.3:.76);return
 case 'rotate':scene.rotate();return
 case 'home':focus(index);return
 case 'overview':close();scene.overview();return
 case 'focus':focus(+key);return
 case 'install':install?.prompt();install=null;close();return
 case 'update':persist();update?.postMessage('activate');return
 case 'demo':
  if(real){s=real;real=null;catchup(s,Date.now());focus(0)}
  else{real=s;s=showcase();focus(0);scene.overview();message('Démo · Carte → Forge stellaire')}
  audio();return
 case 'reserve':case 'speed':case 'slots':case 'motor':case 'clutch':case 'boost':case 'drive':
 case 'ratio':case 'toggle':case 'remove':case 'research':case 'deliver':case 'pole':case 'partBuy':{
  const cmd=({deliver:'build',partBuy:'part'})[op]||op
  const arg=op==='partBuy'?slot:['ratio','research'].includes(op)?+key:key
  const place=['toggle','remove','partBuy'].includes(op)?+key:+slot
  if(!transact(s,index,cmd,arg,place)){
   sound('fail')
   if(op==='speed')message('Encore '+(cost(p,'speed').ingot-s.stock.ingot)+' lingot(s) pour accélérer')
   else if(op==='boost')message(p.off?'Réembraye le moteur':'Turbo en recharge')
   else message('Ressources insuffisantes')
   return
  }
  sound('buy');persist();audio()
  if(op==='pole'){
   close()
   if(key==='cosmos'&&!prefs.reduced){
    scene.overview()
    const state=s
    setTimeout(()=>{if(s===state)focus(s.poles.length-1)},1050)
   }else focus(s.poles.length-1)
   message(key==='cosmos'?'Compression réussie':'Convoyeur raccordé')
  }else if(op==='deliver'||op==='research'||op==='reserve')open(tab)
  else{
   close()
   if(op==='ratio')message('Rapport appliqué · '+fmt(power(s,p).rpm)+' tr/min')
   if(op==='boost')message('Turbo ×2,5 · 8 secondes')
   if(op==='speed')message('Vitesse · '+Math.round(power(s,p).rpm)+' tr/min')
   if(power(s,p).load>1)message('Surcharge · touche le moteur pour ajouter 5 kW')
  }
  hud();return
 }
 default:open(action)
 }
}
function tick(now){
 if(!owner)return
 if(!document.hidden&&now-prev>=(prefs.reduced?32:14)){
  prev=now
  catchup(s,Date.now(),(p,k,n,i)=>{
   scene.event(p,k,n,i)
   if(p===current())sound(k==='resonance'?'buy':'forge')
  })
  if(!dialog.open)scene.draw(s,now,prefs.reduced)
  if(now-painted>145){hud();painted=now}
  if(now-lastSave>3000){persist();lastSave=now}
 }
 requestAnimationFrame(tick)
}
$('nav').innerHTML=[['build','build','Construire'],['research','science','Recherche'],['project','ship','Chantiers'],['map','map','Carte'],['help','guide','Guide']].map(([key,icon,title])=>btn(key,ico(icon)+title)).join('')
$('#options').innerHTML=svg('settings')
document.addEventListener('pointerdown',unlock,{once:true})
document.addEventListener('click',e=>{
 const action=e.target.closest('button')?.dataset.act
 if(action)act(action)
})
dialog.oncancel=e=>{e.preventDefault();if(owner)close()}
dialog.onclick=e=>{const b=dialog.getBoundingClientRect();if(owner&&e.target===dialog&&(e.clientY<b.top||e.clientX<b.left||e.clientX>b.right))close()}
document.onkeydown=e=>{
 if(!owner||dialog.open||e.repeat)return
 unlock()
 const key={'+':'in','-':'out',' ':'boost',Enter:'speed',m:'map',Escape:'home'}[e.key]
 if(key){e.preventDefault();act(key)}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e})
if('serviceWorker' in navigator){
 let controlled=!!navigator.serviceWorker.controller
 navigator.serviceWorker.register('./sw.js').then(reg=>{
  function check(){if(reg.waiting&&controlled){update=reg.waiting;message('Mise à jour disponible dans Réglages')}}
  check();reg.onupdatefound=()=>{reg.installing.onstatechange=check}
  navigator.serviceWorker.ready.then(()=>{cached=true;if(tab==='settings')open(tab)})
 })
 navigator.serviceWorker.oncontrollerchange=()=>{if(controlled)location.reload();controlled=true}
}
acquire(ok=>{
 owner=ok;s=restore()
 if(!ok){
  page('Partie déjà ouverte',desc('Ferme l’autre onglet avant de reprendre.')+btn('retry','Reprendre'))
  return
 }
 const dt=Date.now()-s.date,before={...s.stock}
 catchup(s,Date.now())
 if(dt>15000)message(Object.keys(before).filter(k=>s.stock[k]>before[k]).map(k=>'+'+fmt(s.stock[k]-before[k])+' '+labels[k]).join(' · ')||'Aucune livraison supplémentaire')
 if(dt<0)message('Horloge reculée · gains hors ligne suspendus')
 audio();hud();persist();requestAnimationFrame(tick)
 return new Promise(r=>release=r)
})
document.onvisibilitychange=()=>{if(owner){catchup(s,Date.now());persist()}}
window.onpagehide=()=>{persist();owner=false;release?.()}
window.onpageshow=e=>{if(e.persisted)location.reload()}
