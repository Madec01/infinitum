import {lesson,notebook,catalog,book,destination} from './guide.js'
import {updates} from './updates.js'
import {lines,lineStatus} from './routes.js'
import {name,panelAreas} from './areas.js'
import {city,district,readyDistrict,progress} from './city.js'
import {districts} from './districts.js'
import {storage} from './districts.js'
import {controlsPanel,readRule} from './control.js'
import {topology} from './mechanical.js'
import {forecast,delta,layers} from './diagnostic.js'
import {materials,recipe,tech,limit,net,cost,price,batch} from './economy.js'
import {plan,archivePlan,fetchPlan} from './plans.js'
import {star,favorite,picture,images,rackControl,drawRack} from './rack.js'
import {parts,links,node,remaining,label,orders,capacity,challenges} from './parts.js'
import {empty,starter,compile,tick,edit,deliver} from './atelier.js'
import {save,load,resume} from './atelier-save.js'
import {makeScene} from './atelier-scene.js'
import {controls} from './inputs.js'
import {silence,sound,unlock,ambience,sliders,nextRecord} from '../audio.js'

const $=q=>document.querySelector(q),dialog=$('dialog')
const paths={
 stock:'M12 2 22 7V17L12 22 2 17V7ZM2 7 12 12 22 7M12 12V22M7 5 17 10',
 links:'M10 14Q6 10 11 6L14 3C20 -1 25 6 20 11L17 14M14 10Q18 14 13 18L10 21C4 25 -1 18 4 13L7 10',
 power:'M12 2V12M7 5A9 9 0 1 0 17 5',
 undo:'M9 4 3 10 9 16M3 10H15Q22 10 21 17Q21 20 17 21',
 report:'M3 20H21M5 16V10H8V16M11 16V4H14V16M17 16V7H20V16',
 home:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15M8 12H16M12 8V16',
 free:'M2 12Q12 -3 22 12Q12 27 2 12ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 off:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
 settings:'M3 6H6M10 6H21M6 4H10V8H6ZM3 12H14M18 12H21M14 10H18V14H14ZM3 18H7M11 18H21M7 16H11V20H7Z',
 help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9C9 4 17 6 15 10Q12 12 12 14M12 17V17.3',
 gear:'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12M12 2V4M2 12H4M12 22V20M22 12H20M5 5L7 7M5 19L7 17M19 5L17 7M19 19L17 17',
 wire:'M14 2L4 14H11L10 22L20 9H13Z',
 lamp:'M8 17C8 13 5 13 5 9A7 7 0 1 1 19 9C19 13 16 13 16 17ZM9 20H15M11 22H13',
 press:'M3 3H21V7H3ZM5 7V20M19 7V20M12 7V12M8 12H16V15H8ZM3 20H21',
 pump:'M12 2Q19 11 19 15A7 7 0 1 1 5 15Q5 11 12 2ZM8 15Q8 18 11 18',
 battery:'M3 6H20V18H3ZM22 10V14M7 10V14M11 10V14M15 10V14',
 engine:'M3 18A10 10 0 1 1 21 18ZM12 14L17 8M3 12H5M12 4V6M19 12H21',
 shaft:'M3 7H6V17H3ZM18 7H21V17H18ZM6 10H18M6 14H18',
 belt:'M7 6H17A6 6 0 0 1 17 18H7A6 6 0 0 1 7 6ZM7 11V13M17 11V13'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(paths[k]||paths.gear)+'"/></svg>'
const btn=(a,t,cls='',disabled=false)=>'<button data-act="'+a+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+t+'</button>'
const row=(a,b)=>'<div class="row">'+a+'<b>'+b+'</b></div>'
const num=x=>Number(x||0).toFixed(1).replace('.',',')
const set=(q,v)=>{if($(q).innerHTML!==v)$(q).innerHTML=v}
for(const b of document.querySelectorAll('[data-act]'))if(paths[b.dataset.act]&&b.id!=='meters')b.insertAdjacentHTML('afterbegin',icon(b.dataset.act))
let state,first,muted,draw,graph,report={},noticeTimer,dirty=true,last=performance.now(),nextHUD=0,page=''
try{
 state=load()
 first=!localStorage.getItem('industrie-help')
 muted=localStorage.getItem('industrie-mute')==='true'
}catch{state=starter();first=true}
const undo=[],ui={layer:0,selected:null,mode:'',type:'',preview:null,dir:0}
const camera=controls($('#bench'),tap,drag,release,valve,port)
const {prefs,save:saveGuide,discover}=notebook()
let tip=''
function introduce(key){
 const taught=prefs.electric?['turbine','shaft','dynamo','lamp','wire']:['engine','shaft','drill','press','assembly','furnace']
 if(prefs.active&&taught.includes(key)){discover(key);return}
 if(discover(key))tip=key
}
function refreshGuide(){
 const box=$('#coach')
 if(!tip&&!prefs.active&&report.overload)introduce('overload')
 const step=ui.lesson=prefs.active?lesson(state,ui,prefs.electric):null
 const msg=tip?{title:catalog[tip][0],text:catalog[tip][1]}:step
 const key=JSON.stringify([tip,msg])
 if(box.dataset.key!==key){
  dirty=true;box.dataset.key=key;box.hidden=!msg
  if(msg)box.innerHTML='<div><strong>'+(tip?'Découverte':msg.step+' / '+(prefs.electric?4:7))+' · '+msg.title+'</strong>'+msg.text+'</div>'+
   (tip?btn('dismiss','Compris'):(msg.button?btn('coach',msg.button,'active'):'')+'<button aria-label="Suspendre le guide" data-act="guideSkip">×</button>')
 }
 const h=!tip&&step?.highlight
 const next=h&&($('#rack [data-part="'+h+'"]')||$('[data-act="'+h+'"]'))
 const prev=$('.guide-focus')
 if(prev!==next){prev?.classList.remove('guide-focus');if(next)next.classList.add('guide-focus')}
}
function notice(msg){
 $('#notice').textContent=msg;$('#notice').hidden=false
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').hidden=true,2900)
}
function persist(){
 try{save(state);localStorage.setItem('industrie-mute',String(!!muted));return true}
 catch{notice('Sauvegarde locale indisponible.')}
}
function ready(){
 graph=compile(state);drawRack(state)
 report=tick(state,graph,.00001)
 dirty=true
}
function reset(){
 Object.assign(ui,{repeat:false,plane:0,fits:null,plan:null,selected:null,mode:'',type:'',preview:null,dir:0,replace:false})
 dirty=true
}
function commit(candidate,id=null){
 undo.push(state)
 if(undo.length>35)undo.shift()
 state=candidate;ready();reset()
 ui.selected=id
 persist()
}
function run(cmd,id=null){
 try{
  commit(edit(state,cmd),id)
  if(['place','link'].includes(cmd.kind))introduce(cmd.type)
  const cue={place:'place',stamp:'place',move:'place',link:'link',unlink:'remove',remove:'remove',rotate:'rotate',valve:'stop',shift:'rotate',expand:'buy'}[cmd.kind]
  if(cue)sound(cue)
  return true
 }
 catch(e){notice(e.message);sound('fail');return false}
}
function toggle(id){
 const v=state.nodes[id]
 sound(parts[v.type].source?v.on?'stop':'start':'link')
 run({kind:'toggle',id},id)
}
function select(id){
 reset();ui.selected=id

}
function preview(id){
 const {mode,selected,type,replace,dir}=ui
 const command=mode==='stamp'?{kind:'stamp',plan:ui.plan,id}:mode==='link'?{kind:'link',id:selected,to:id,type}:mode==='move'?{kind:'move',id:selected,to:id,dir}:{kind:'place',id,type,replace,dir,plane:ui.plane}
 const p={id,command}
 if(mode==='link')p.link={a:selected,b:id,type}
 try{
  const result=edit(state,command)
  if(mode==='stamp')p.pieces=Object.keys(result.nodes).filter(i=>!state.nodes[i]).map(i=>[+i,result.nodes[i]])
  else if(!p.link)p.piece=result.nodes[id]
  else{
   const sim=compile(result)
   const r=tick(result,sim,1/30)
   if(type==='wire')p.message='Circuit · '+num(r.generated)+' W produits · '+num(r.used)+' W utilisés'
   else p.message=r.capacity?'Demande estimée · '+num(r.wanted)+' / '+r.capacity+' W'+(r.overload?' · surcharge':''):'Arbre à l’arrêt · liaison compatible'
  }
  if(mode==='place'||mode==='move'){
   p.mates=compile(result).edges.filter(e=>e.type==='mesh'&&(e.a===id||e.b===id)).map(e=>e.a===id?e.b:e.a)
   const count=p.mates.length
   if(count)p.message=count+' contact'+(count>1?'s':'')+' automatique'+(count>1?'s':'')
  }
  if(mode==='place'&&parts[type].teeth||mode==='link'&&type!=='wire')
   p.message=(p.mates?.length?p.mates.length+' contact · ':'')+delta(forecast(state),forecast(result),id)
  const fees=result.spent.map((q,i)=>q>state.spent[i]?(q-state.spent[i])+' '+materials[i].toLowerCase():'').filter(Boolean)
  if(fees.length)p.message=fees.join(' · ')+(p.message?' · '+p.message:'')
 }catch(e){p.error=e.message}
 ui.preview=p;dirty=true
}
function confirm(){
 const p=ui.preview
 if(!p||p.error)return
 const {repeat,type,dir,plane}=ui
 if(run(p.command,p.id)&&repeat&&ui.lesson?.type!==type&&(remaining(state,type)>0||state.bins[cost(type)[0]]>=cost(type)[1])){choose(type);ui.dir=dir;ui.plane=plane}
}
// A horizontal drag over the red handwheel previews a valve setting.
let adjusting=null
function valve(action,p,project,u){
 if(action==='start'){
  if(ui.mode)return false
  for(const id of graph.ids)if(state.nodes[id].type==='engine'){
   const [x,y]=project(id,51)
   if(Math.hypot(p.x-x,p.y-y)<Math.max(11,10*u)){
    adjusting={id,start:state.nodes[id].speed};return true
   }
  }
  return false
 }
 const {id,start}=adjusting
 if(action==='slide'){
  const speed=Math.max(15,Math.min(60,start+Math.round(p/7)))
  ui.valve={id,speed};dirty=true
  return
 }
 const speed=ui.valve?.speed
 adjusting=ui.valve=null;dirty=true
 if(action==='set'&&speed){
  run({kind:'valve',id,speed},id)

 }else if(action==='tap')tap(id)
}
function tap(id){
 if(!draw)return
 const n=state.nodes[id]
 if(first&&!ui.mode){first=false;try{localStorage.setItem('industrie-help','1')}catch{}}
 if(ui.mode){
  if(ui.mode==='link'&&ui.selected===null){
   if(!n)return notice('Touche la pièce de départ.')
   if(ui.type==='wire'?!parts[n.type].electric:parts[n.type].only)return notice('Cette pièce n’a pas le port voulu.')
   ui.selected=id;dirty=true;return
  }
  if(ui.repeat){preview(id);if(!ui.preview.error)confirm();return}
  if(ui.preview?.id===id&&!ui.preview.error)return confirm()
  preview(id);return
 }
 if(!n){
  if(ui.selected!==null)reset()
  else{ui.socket=id;panel('stock')}
  return
 }
 introduce(n.type)
 const direct=['engine','turbine','clutch','relay'].includes(n.type)
 if(direct){toggle(id)}
 else select(id===ui.selected?null:id)
}
function drag(id,begin){
 if(begin){
  if(ui.mode||!state.nodes[id])return false
  reset();ui.selected=id;ui.mode='move';ui.dir=state.nodes[id].dir
  return true
 }
 if(id!==null&&id!==ui.preview?.id)preview(id)
}
function release(id){
 if(id===null||id===ui.selected){reset();return}
 preview(id)
}
function describe(n){
 const d=parts[n.type],rate=Math.abs(n.rpm)
 const issue=t=>'<span class="bad">'+t+'</span>'
 if(d.source&&!n.on)return 'Vanne fermée · '+capacity(state,n)+' W disponibles'
 if(n.type==='wheel')return num(n.rpm)+' tr/min · '+num(n.inertia)+' / 48 J en rotation'
 if(recipe[n.type])return (n.fault?issue(n.fault+(n.fault.includes('Seuil')?' · voir Stocks':'')):num(n.rate)+' /min')+' · '+num(rate)+' tr/min · '+num(n.torque)+' N·m'
 if(n.type==='battery')return Math.floor(n.charge)+' / '+(storage(state))+' J · '+(n.watts<0?'sortie ':'entrée ')+num(Math.abs(n.watts))+' W'
 if(['relay','clutch'].includes(n.type))return (n.on?'En prise':'Coupé')+(n.type==='clutch'?' · ports '+(n.dir%2?'verticaux':'horizontaux'):'')
 if(n.type==='auto')return n.powered?'Livraison automatique · régulation active':'Relie le régulateur au courant.'
 if(d.watts)return !n.on?'Éteint':n.watts?num(n.watts)+' W · en service':issue(n.fault||'Hors tension')
 if(parts[n.type].load&&!n.on)return 'En pause'
 if(!n.driven)return issue('Aucun arbre moteur connecté')
 if(n.blocked)return issue('Piston bloqué · '+num(n.torque)+' / 5 N·m')
 let info=(n.rpm<0?'↶ ':'↷ ')+num(rate)+' tr/min · '+num(n.torque)+' N·m'
 if(n.type==='pump'&&rate<35.95)info=issue('Débit nul · '+num(rate)+' / 36 tr/min')
 else if(n.type==='pump'&&!report.lamps)info=issue('Galerie dans le noir')
 else if(n.type==='dynamo')info+=' · '+(n.idleDynamo?'régulée':num(n.watts)+' W')
 return info+(n.over?' · '+issue('surcharge'):'')
}
function inspect(){
 const {selected:id,mode,preview:p,type}=ui,n=state.nodes[id]
 if(mode==='place'&&!ui.fits){
  const [material,price]=cost(type)
  const canBuild=remaining(state,type)>0||state.bins[material]>=price
  const owned={...state.owned,[type]:(state.owned[type]||0)+1}
  ui.fits=Array.from({length:42},(_,id)=>{
   try{
    if(!canBuild||state.nodes[id])return 0
    const n={...node(type),dir:ui.dir,plane:ui.plane}
    const v={...state,owned,nodes:{...state.nodes,[id]:n}}
    return topology(v).edges.some(e=>e.type==='mesh'&&(e.a===id||e.b===id))?2:1
   }catch{return 0}
  })
 }
 const active=!!(mode||n)
 document.body.classList.toggle('inspecting',active)
 $('#inspect').hidden=!active
 if(!active){if($('#inspect').childElementCount)$('#inspect').replaceChildren();$('#inspect').dataset.key='';return}
 let title,info,actions=''
 if(mode){
  const item=parts[type]||links[type]
  title=(mode==='move'?'Déplacer':mode==='stamp'?'Copie':item.name)+(p?' · '+label(p.id):'')
  info=p?.error?'<span class="bad">'+p.error+'</span>':p?.message||(p?(p.link?'Trajet libre · '+label(p.link.a)+' → '+label(p.link.b):'Socle libre · orientation '+['est','sud','ouest','nord'][ui.dir]):'')||(
   mode==='link'?(id===null?'Touche le départ, puis la destination.':label(id)+' → touche la destination. ')+item.hint:
    mode==='stamp'?'Choisis le coin supérieur gauche du plan.':mode==='move'?'Les liaisons manuelles seront détachées.':'Touche un socle. '+item.hint)
  if(mode==='place'&&item.teeth&&!item.upper)actions+=btn('plane',ui.plane?'En haut':'En bas')
  else if(mode!=='link'&&mode!=='stamp')actions+=btn('orient','Pivoter')
  if(mode==='place'&&!ui.replace)actions+=btn('repeat',ui.repeat?'En série ✓':'En série',ui.repeat?'active':'')
  actions+=btn('confirm',mode==='link'?'Relier':ui.replace?'Remplacer':'Poser','brass',!p||!!p.error)
 }else{
  title=parts[n.type].name+' · '+label(id)
  info=describe(n)
  if(ui.layer===1&&!parts[n.type].only)info+=' · pertes '+Math.round(100*n.loss)+' %'
  if(ui.layer===3&&recipe[n.type]){const i=recipe[n.type][0];info+=' · '+materials[i]+' '+state.bins[i]+'/'+limit(state,i)}
  if(parts[n.type].teeth&&!parts[n.type].upper)actions+=btn('lift',n.plane?'Descendre':'Monter')
  if(n.type==='gearbox')actions+=btn('shift','Rapport ×'+(n.ratio||1))
  if(n.type==='engine')actions+=btn('valve','Vanne · '+n.speed)
  if(['clutch','relay','turbine','engine'].includes(n.type)||parts[n.type].load||parts[n.type].watts)actions+=btn('toggle',n.on?'Couper':'Activer')
  if(parts[n.type].watts)actions+=btn('priority',n.priority?'Prioritaire':'Priorité',n.priority?'active':'')
  actions+=btn('copy','Copier')+btn('more','Modifier')
 }
 const key=[mode,id,type,title,actions].join()
 if($('#inspect').dataset.key!==key){
  $('#inspect').dataset.key=key
  $('#inspect').innerHTML='<div class="headline"><strong>'+title+'</strong>'+btn('cancel','×')+'</div><div id="details"></div><div class="actions">'+actions+'</div>'
 }
 set('#details',info)
}
function hud(){
 refreshGuide()
 const s=state,r=report
 set('.brand small',(s.others.length?name(s.site):'Mes ateliers')+' ▾')
 const meter=(k,val,unit,warn)=>'<span>'+icon(k)+'<b class="'+(warn?'bad':'')+'">'+val+'</b><em>'+unit+'</em></span>'
 set('#meters',meter('engine',Math.round(r.wanted)+' / '+(r.capacity||Object.values(s.nodes).reduce((a,n)=>a+(capacity(s,n)||0),0)),'W',r.overload)+meter('wire',Math.round(r.generated),'W él.')+meter('battery',Math.floor(r.stored),'J'))
 inspect()
 set('#bins',materials.map((m,i)=>{
  const change=net(s,i)
  return '<span>'+m+'<b>'+s.bins[i]+'</b><em class="'+(change<0?'bad':'ok')+'">'+(change>0?'+':'')+change+'/min</em></span>'
 }).join(''))
 const active=r.local.capacity>0
 const power=$('[data-act=power]')
 if(power.classList.contains('live')!==active){
  power.classList.toggle('live',active);power.classList.toggle('brass',!active)
  power.innerHTML=icon('power')+(active?'Arrêter':'Démarrer')
 }
 $('[data-act=undo]').disabled=!undo.length
 const intro=first&&s.site===0?'Démarre la foreuse. Glisse une machine sur un trou, puis relie ses axes du doigt.':''
 const built=t=>Object.values(s.nodes).some(n=>n.type===t)
 const guide=!built('furnace')?'Une fonderie transforme le minerai en lingots.':!built('press')?'La presse transforme les lingots en pièces.':!built('assembly')?'L’assemblage ouvre la fabrication de machines.':''
 const tip=ui.layer===1?'Arbres · tr/min · touche une pièce pour lire le couple et les pertes':ui.layer===2?'Courant · '+num(r.generated)+' W produits · '+num(r.used)+' W utiles · '+num(r.waste)+' W perdus':ui.layer===3?'Flux via le stock commun · unités/min · touche un arrêt pour en connaître la cause':r.overload?'Surcharge · '+name(r.fault.site)+' '+label(r.fault.id)+' · '+num(r.fault.wanted)+' / '+r.fault.cap+' W':r.auto?'Régulateur en service · livraisons automatiques':r.local.capacity?(s.others.length?'':guide)||'Production · '+Math.round(r.rate)+' pièces/min · '+num(r.water)+' m³/s · '+num(r.used)+' W utiles':'Atelier à l’arrêt · touche un socle pour construire'
 set('#hint',ui.mode||ui.selected!==null?'':ui.lesson?(prefs.electric?'Mission · éclairer la galerie':s.done[0]?'Prochaine étape · fabriquer un module':'Mission · réparer le pont · '+s.bins[2]+' / 6 pièces'):intro||tip)
 const all=s.earned.every(Boolean)
 const key=s.tier+':'+s.history.length+':'+s.city?.join()
 if($('#town').dataset.key!==key){
  $('#town').dataset.key=key
  $('#sky').style.filter='brightness('+(.77+.04*s.history.length)+')'
  $('#town').innerHTML=Array.from({length:10*s.history.length+8*(s.city||[]).filter(Boolean).length},(_,i)=>'<i style="left:'+(15+i*39.3%70)+'%;top:'+(42+i*17.65%26)+'%"></i>').join('')+
   (s.done[0]?[0,1,2].map(j=>'<div class="smoke" style="animation-delay:-'+j*1.6+'s"></div>').join(''):'')
 }
 const jobs=orders[s.tier]
 const finished=all&&s.tier===2
 const tier=finished?'city':String(s.tier)
 if($('#jobs').dataset.tier!==tier){
  $('#jobs').dataset.tier=tier
  $('#jobs').innerHTML=jobs.map(([name],i)=>btn('job:'+i,icon(['press','pump','wire'][i])+'<strong>'+name+'</strong><em></em><span class="bar"><i></i></span>','job')).join('')
 }
 if(finished){
  const summary=[['areas','Ateliers',s.others.length+1+' sites'],['city','Quartiers',(s.city||[]).filter(Boolean).length+' / 8'],['lines','Lignes',(s.km||[]).reduce((a,b)=>a+b,0)+' km']]
  summary.forEach(([action,title,value],i)=>{
   const el=$('#jobs').children[i]
   el.dataset.act=action;el.querySelector('strong').textContent=title
   el.querySelector('em').textContent=value;el.querySelector('i').style.width='100%'
   el.classList.add('ready')
  })
 }else jobs.forEach(([name,target,unit],k)=>{
  const el=$('#jobs').children[k],done=s.earned[k],enough=s.goods[k]+1e-6>=target
  el.classList.toggle('ready',!done&&enough||all)
  el.querySelector('em').innerHTML=all?(s.tier===2?'Cité →':'Suite →'):done?'✓ Restauré':enough?'Livrer →':Math.floor(s.goods[k])+' / '+target+' '+(k===0?'pcs':unit)
  el.querySelector('i').style.width=(done?100:Math.min(100,s.goods[k]*100/target))+'%'
 })
 if(dialog.open&&page==='lines'&&$('#distance'))set('#distance',lineStatus(s))
 if(dialog.open&&page.startsWith('district:')&&$('#target')){
  const i=+page.split(':')[1]
  set('#target',progress(s,i,row));$('[data-act="restore:'+i+'"]').disabled=!readyDistrict(s,i)
 }
 if(dialog.open&&(page==='report'||page.startsWith('job:')))refreshPanel()
}
function tiles(data,act,filter=()=>true){
 return '<div class="tiles">'+Object.entries(data).filter(([t,d])=>filter(t,d)).map(([t,d])=>{
  const count=remaining(state,t)
  const [index,qty]=cost(t),locked=d.unlock!=null&&!state.done[d.unlock]
  return '<div class="tile">'+btn(act+':'+t,picture(t)+'<span>'+d.name+'<em>'+(d.source?d.source+' W':d.load?d.load+' W à 30 tr/min':d.upper?'Bas '+d.teeth+' · haut '+d.upper:d.teeth?'Contact '+(60-d.teeth):d.watts?d.watts+' W':d.hint.split('.')[0])+'</em></span><i>'+(locked?'Verrouillé':count?count+' en stock':qty+' '+materials[index].toLowerCase())+'</i>','',locked)+'<button data-act="star:'+t+'" aria-label="Favori · '+d.name+'" aria-pressed="'+favorite(t)+'">'+(favorite(t)?'★':'☆')+'</button></div>'
 }).join('')+'</div>'
}
function refreshPanel(){
 const s=state,r=report
 if(page==='report'){
  const power=(r.fault?row('Surcharge · '+name(r.fault.site)+' '+label(r.fault.id),num(r.fault.wanted)+' / '+r.fault.cap+' W'):'')+row(name(s.site)+' · moteurs',num(r.local.power)+' / '+r.local.capacity+' W')+row('Tous les ateliers · puissance utilisée',num(r.power)+' / '+r.capacity+' W')+row('Dynamo · production',num(r.generated)+' W')+
   row('Récepteurs · consommation',num(r.used)+' W')+row('Batteries · réserve',num(r.stored)+' J')+row('Excédent dissipé',num(r.waste)+' W')
  const totals=row('Travail mécanique',Math.round(s.energy)+' J')+row('Électricité produite',Math.round(s.generated)+' J')+row('Utilisée / perdue',Math.round(s.consumed)+' / '+Math.round(s.wasted)+' J')+
   row('Pièces · stock / total',s.stock+' / '+s.made)+row('Eau évacuée',num(s.water)+' m³')
  set('#instant',power);set('#totals',totals)
  set('#rates',row('Pièces par minute',num(r.rate))+row('Pompage',num(r.water)+' m³/s')+row('Rendement électrique',s.generated?Math.round(s.consumed/s.generated*100)+' % utilisés':'—'))
 }else{
  const k=+page.split(':')[1],target=orders[s.tier][k][1]
  set('#delivery',row('En réserve',Math.floor(s.goods[k])+' / '+target))
  const b=$('[data-act="deliver:'+k+'"]')
  if(b)b.disabled=s.goods[k]+1e-6<target||s.earned[k]
 }
}
function boost(s){
 return btn('improve','Améliorer les machines','brass')
}
let cityScroll=0
function panel(which){
 if($('.pan'))cityScroll=$('.pan').scrollLeft
 page=which
 const [k,v]=which.split(':'),s=state,id=ui.selected,n=s.nodes[id]
 let title,body
 if(k==='welcome'){
  const advanced=s.done[0]&&s.gross[3]
  title='La cité endormie'
  body='<div class="dawn">147 ans de silence</div><p><b>Ton but est de rallumer le cœur de la cité.</b> Construis des machines, livre leurs produits et restaure cinq quartiers pour accéder au cœur.</p>'+
   '<h3>'+(advanced?'Ton prochain défi':'Première mission · le pont')+'</h3>'+
   (advanced?'<p>'+destination(s)+'</p>':'<p>'+(s.done[0]?destination(s):'Le pont est brisé. Livre 6 pièces pour le réparer et recevoir une turbine. Tu en as déjà '+s.bins[2]+' en réserve.')+'</p>'+
   '<div class="chain">'+['drill','furnace','press'].map((t,i)=>'<div>'+picture(t)+['Minerai','Lingots','Pièces'][i]+'</div>').join(' → ')+'</div>')+
   btn(advanced?'after':'guideStart',advanced?'Voir mes possibilités':'Me guider sur l’établi →','primary')+btn('guideSkip','Explorer librement')+
   '<small>Le bouton ? permet de reprendre le guide à tout moment.</small>'
 }else if(k==='after'){
  title='À toi de choisir'
  body='<p>'+destination(s)+'</p><h3>Électrifier les verrières</h3><p>Pose la turbine gagnée au pont et démarre-la. Relie-la par un axe à une dynamo. Tire un câble de la dynamo à une lampe pour éclairer la galerie.</p>'+
   btn('guideLight','Me guider pour l’éclairage','primary')+'<h3>Automatiser l’atelier</h3><p>Programme une livraison quand une commande est prête.</p>'+btn('automation','Créer une règle')+btn('city','Explorer la cité')
 }else if(k==='book'){
  title='Carnet d’atelier'
  body=btn('help','← Guide')+book()
 }else if(k==='lines'){
  title='Lignes régionales'
  body=lines(s,btn)
 }else if(k==='areas'){
  title='Mes ateliers'
  body=panelAreas(s,btn)
 }else if(k==='city'){
  title='La cité des brumes'
  body=btn('lines','Lignes régionales')+city(s,btn)
 }else if(k==='district'){
  title=districts[v][0]
  body=district(s,+v,btn,row)
 }else if(k==='automation'){
  title='Automates'
  body=controlsPanel(s,btn)
 }else if(k==='plans'){
  title='Plans de montage'
  body='<p>Le plan conserve les pièces, les liaisons et les règles locales. Chaque nouvelle copie utilise le matériel et les ressources disponibles.</p>'+[1,2,3,4,5].map(i=>{
   const p=fetchPlan(i)
   return '<div class="actions">'+btn('record:'+i,(p?'Remplacer':'Créer')+' '+i)+btn('paste:'+i,p?'Poser · '+p.cells.length+' pièces':'Vide','',!p)+'</div>'
  }).join('')
 }else if(k==='rewrite'){
  title='Remplacer le plan '+v+' ?'
  body=btn('plans','Annuler')+btn('overwritePlan:'+v,'Remplacer','bad')
 }else if(k==='bins'){
  title='Stocks et fabrication'
  body='<p>Le débit net est mesuré sur la dernière minute, achats et livraisons compris. Le seuil protège ton stock de la transformation et des expéditions automatiques. Valide chaque seuil avec ✓.</p>'+
   materials.map((m,i)=>row(m,s.bins[i]+' / '+limit(s,i)+' · '+net(s,i)+'/min')+'<div class="row">Seuil<input type="number" id="target'+i+'" aria-label="Seuil '+m+'" value="'+s.reserve[i]+'" min="0" max="'+limit(s,i)+'"><button style="width:44px" data-act="reserve:'+i+'" aria-label="Appliquer le seuil '+m+'">✓</button></div>').join('')+
   '<h3>Par cycle</h3>'+Object.keys(recipe).map(t=>{const [i,a,b]=batch(s,t);return row(parts[t].name,(i?a+' '+materials[i-1]:'Roche')+' → '+b+' '+materials[i])}).join('')+boost(s)
 }else if(k==='estimate'){
  title=tech[v][0]
  const [i,qty]=price(s,v)
  body='<p>'+tech[v][1]+'</p>'+row('Coût',qty+' '+materials[i].toLowerCase())
  try{
   const next=edit(s,{kind:'upgrade',type:v})
   body+='<h3>Projection à 3 secondes</h3><p>'+delta(forecast(s),forecast(next),Object.keys(s.nodes).find(i=>s.nodes[i].type===v))+'</p>'+btn('buy:'+v,'Investir','brass')
  }catch(e){body+='<p>'+e.message+'</p>'}
  body+=btn('improve','Retour')
 }else if(k==='improve'){
  title='Investissements'
  body='<p>Les améliorations bénéficient à tout le parc. Le montage détermine toujours le débit réel.</p>'+Object.entries(tech).map(([t,[name,hint]])=>{
   const [i,qty,max]=price(s,t)
   return btn('estimate:'+t,'<span>'+name+' · '+(s.levels[t]||0)+'<em>'+hint+'</em></span><b>'+(max?'Max':qty+' '+materials[i].toLowerCase())+'</b>','',max)
  }).join('')
 }else if(k==='stock'){
  title=ui.replace?'Remplacer la pièce':'Réserve de pièces'
  body=btn('plans','Mes plans')+'<p>Une étoile épingle un favori. Les pièces construites restent disponibles après démontage.</p>'+
   '<h3>Force et transmission</h3>'+tiles(parts,'pick',(t,d)=>!d.electric&&!d.load)+
   '<h3>Production</h3>'+tiles(parts,'pick',(t,d)=>d.load)+
   '<h3>Électricité</h3>'+tiles(parts,'pick',(t,d)=>d.only)+
   '<p>Le pont fournit une turbine, les canaux un régulateur et les verrières un second moteur.</p>'
 }else if(k==='links'){
  title='Relier deux pièces'
  body='<p>Les roues compatibles en contact s’engrènent seules. Pour les autres connexions, choisis une liaison.</p>'+
   Object.entries(links).map(([t,d])=>btn('connect:'+t,icon(t==='chain'?'links':t)+d.name+' · '+(remaining(s,t)||"1 pièce à fabriquer")+"<em>"+d.hint+'</em>','',!!n&&(t==='wire'?!parts[n.type].electric:parts[n.type].only))).join('')+
   (n?'<p>Départ · '+parts[n.type].name+' '+label(id)+'</p>':'')
 }else if(k==='more'){
  title=parts[n.type].name+' · '+label(id)
  body='<p>'+parts[n.type].hint+'</p>'+btn('zoom','Cadrer cette pièce')+btn('group','Copier le réseau')+btn('move','Déplacer')+btn('rotate','Pivoter de 90°')+btn('replace','Remplacer · garder les liens compatibles')+btn('remove','Démonter','bad')+
   '<h3>Liaisons</h3>'+s.edges.map(({a,b,type},i)=>a===id||b===id?btn('cut:'+i,links[type].name+' · '+label(a===id?b:a)+'<em>Retirer</em>'):'').join('')+
   '<p>Pour désengrener deux roues, déplace l’une des deux.</p>'
 }else if(k==='shift'){
  title='Boîte de vitesses'
  const a=forecast(s)
  body='<p>Le rapport multiplie la vitesse en aval. Accélérer réduit le couple disponible.</p>'+[.5,1,1.5,2].map(ratio=>{
   const b=forecast(edit(s,{kind:'shift',ratio,id}))
   return btn('ratio:'+ratio,'× '+ratio+'<em>'+delta(a,b)+'</em>',ratio===(n.ratio||1)?'active':'')
  }).join('')
 }else if(k==='valve'){
  title='Vanne de vapeur'
  body='<p>Augmenter le régime réduit le couple disponible. Fais glisser la roue rouge horizontalement ou choisis un cran.</p>'+
   [20,30,45,60].map(speed=>btn('speed:'+speed,speed+' tr/min <em>'+num(capacity(s,n)*30/(Math.PI*speed))+' N·m à vide</em>',speed===n.speed?'active':'')).join('')+boost(s)
 }else if(k==='job'){
  const [name,target,unit,task,gift]=orders[s.tier][v]
  title=name
  body='<p>'+task+'</p>'+row('Commande',target+' '+unit)+'<div id="delivery"></div>'+row('Restauration',gift)+
   btn('deliver:'+v,s.earned[v]?'Déjà livré':'Livrer au chantier','brass',true)+
   '<h3>Défi facultatif</h3><p>'+challenges[v]+'</p>'+
   btn('help','Comprendre les machines')
 }else if(k==='report'){
  title='Bilan de l’atelier'
  body=(s.earned.every(Boolean)?'<h3>'+['Les trois quartiers reprennent vie','Les quais sont ouverts','La cité est en marche'][s.tier]+'</h3>'+
   (s.tier<2?btn('next','Ouvrir trois nouveaux chantiers','brass')+'<p>Tu conserves le montage et les technologies. Les réserves de chantier repartent à zéro.</p>':''):'')+
   btn('areas','Agrandir et changer d’atelier')+btn('lines','Lignes régionales')+btn('city','Explorer la cité')+btn('automation','Automates')+btn('plans','Mes plans')+'<div id="instant"></div><div id="rates"></div>'+boost(s)+'<h3>Depuis la première mise en route</h3><div id="totals"></div>'+
   (s.history.length?'<h3>Livraisons</h3>'+s.history.map(h=>row((h.medal?'★ ':'')+h.name,h.size+' pièces · '+Math.round(h.energy)+' J')).join(''):'')
 }else if(k==='overwrite'){
  title='Remplacer la variante '+v+' ?'
  body='<p>Le montage archivé à cet emplacement sera effacé.</p>'+btn('settings','Annuler')+btn('overwrite:'+v,'Remplacer la variante','bad')
 }else if(k==='graphics'){
  title='Graphismes'
  body='<p>Le mode économie allège les modèles et les contours. Choisir un mode sauvegarde puis recharge l’atelier.</p>'+btn('gpu:auto','Automatique')+btn('gpu:eco','Économie')+btn('gpu:detail','Détaillés')
 }else if(k==='audio'){
  title='Ambiance sonore'
  body=btn('mute',muted?'Réactiver le son':'Couper le son')+sliders()+btn('settings','Retour aux réglages')
 }else if(k==='settings'){
  title='Mes ateliers'
  body=btn('audio','Musique et sons')+btn('update','Mettre à jour','brass')+'<p id="updateStatus" role="status"></p>'+btn('automation','Automates')+btn('plans','Mes plans')+btn('bins','Stocks et réserves')+boost(s)+'<p>Sauvegarde automatique sur cet appareil. Conserve une variante avant de faire un essai.</p>'+
   [1,2,3].map(i=>'<div class="actions">'+btn('save:'+i,'Archiver '+i)+btn('load:'+i,'Reprendre '+i,'',!localStorage.getItem('infinitum-industrie-31'+i))+'</div>').join('')+
   btn('graphics','Graphismes · '+({eco:'Économie',detail:'Détaillés'}[localStorage.getItem('industrie-render')]||'Automatique'))+
   btn('clear','Ranger toutes les pièces')+btn('starter','Repartir du montage initial')+btn('blank','Nouvelle partie à vide')
 }else if(k==='help'){
  title='Les clés de l’atelier'
  body='<p>'+catalog.campaign[1]+'</p><div class="memo">'+destination(s)+'</div>'+
   btn(prefs.active?'guideSkip':'guideStart',prefs.active?'Suspendre le guide':'Reprendre le guide','primary')+
   (s.done[0]?btn('guideLight','Guide · éclairer la galerie'):'')+btn('book','Carnet · toutes les fiches')+btn('cards','Fiches automatiques · '+(prefs.cards?'oui':'non'))+btn('welcome','Revoir l’introduction')+
   '<h3>Sur le plateau</h3><p>Touche un trou pour poser une pièce. Valide son aperçu ou touche de nouveau le socle. Maintiens une pièce pour la déplacer. Modifier permet de la tourner, de couper une liaison ou de la démonter.</p>'+
   '<p>Touche un moteur, un interrupteur ou un embrayage pour le manœuvrer. Glisse sur la vanne rouge pour régler la vapeur. Relier tire un axe, une courroie, une chaîne ou un câble entre deux pièces. Les points rouges indiquent une difficulté. Sélectionne la pièce pour la diagnostiquer.</p>'+
   '<h3>Vitesse et force</h3><p>Deux roues voisines totalisant 60 dents au même étage s’engrènent. Monter change l’étage. Une roue double entraîne deux étages sur le même axe. La petite tourne plus vite. Une presse réclame du couple. Une pompe réclame de la vitesse et de la lumière. Une surcharge ralentit tout l’arbre.</p>'+
   '<h3>Électricité</h3><p>Un câble regroupe les deux fils. Les batteries stockent les surplus. Touche une lampe ou un treuil pour le rendre prioritaire. Les automates régulent la charge et livrent les commandes.</p>'+
   '<h3>Caméra et annulation</h3><p>Glisse pour tourner, pince pour zoomer puis glisse pour déplacer. L’œil masque les commandes. Annuler restaure tout l’atelier au moment de la modification précédente, production comprise.</p>'
 }
 const topic=k==='estimate'?'tech-'+v:k==='district'?'district-'+v:k==='job'?'job-'+s.tier+'-'+v:k
 if(discover(topic))body='<div class="memo">'+catalog[topic][1]+'</div>'+body
 $('article').innerHTML='<h2>'+title+'</h2>'+body
 if(k==='settings')updater.render()
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 if($('.pan'))$('.pan').scrollLeft=cityScroll
 dialog.scrollTop=0
 if($('.pan'))$('.pan').scrollLeft=cityScroll
 if(k==='job'||k==='report')refreshPanel()
}
function act(a){
 if(a==='audio')return panel('audio')
 if(a==='nextRecord'){nextRecord();return}
 if(a==='mute'&&dialog.open){muted=!muted;audio();persist();return panel('audio')}
 if(a==='update')return updater.manual()
 const [k,v]=a.split(':'),id=ui.selected,n=state.nodes[id]
 if(k==='coach'&&ui.lesson?.action)return act(ui.lesson.action)
 if(k==='dismiss'){tip='';return hud()}
 if(k==='cards'){prefs.cards=!prefs.cards;tip='';saveGuide();return panel('help')}
 if(k==='book'||k==='welcome')return panel(k)
 if(['guideStart','guideLight','guideSkip','after'].includes(k)){
  prefs.electric=k==='guideLight';prefs.active=prefs.electric||k==='guideStart';tip='';saveGuide()
  if(prefs.active){reset();camera.home()}
  dialog.close();hud()
  if(k==='after')return panel(k)
  return
 }
 if(k==='teach'){choose(v);return hud()}
 if(k==='wake'){toggle(+v);return hud()}
 if(k==='trace'){
  const [from,to,type]=v.split(',')
  reset();Object.assign(ui,{mode:'link',selected:+from,type});preview(+to);return hud()
 }
 if(k==='gpu'){persist();localStorage.setItem('industrie-render',v);location.reload();return}
 if(k==='route'){if(run({kind:'route',id:+v})&&+v>=0)introduce('route-'+v);return panel('lines')}
 if(k==='lines'||k==='graphics'||k==='areas')return panel(k)
 if(k==='visit'||k==='expand'||k==='cloneArea'){
  const cmd=k==='visit'?{kind:k,id:+v}:{kind:'expand',copy:k==='cloneArea'}
  if(run(cmd)){
   dialog.close();camera.home();hud()
   notice(name(state.site)+' · stocks partagés')
  }else $('article p').textContent=$('#notice').textContent
  return
 }
 if(k==='city'||k==='district')return panel(a)
 if(k==='restore'){
  if(run({kind:'restore',id:+v})){sound('restored');return panel('district:'+v)}
  return
 }
 if(k==='automation'||k==='plans')return panel(k)
 if(k==='record'||k==='overwritePlan'){
  try{
   if(k==='record'&&fetchPlan(v))return panel('rewrite:'+v)
   archivePlan(v,state);panel('plans')
  }catch(err){$('article p').textContent=err.message}
  return
 }
 if(k==='paste'){dialog.close();reset();ui.plan=fetchPlan(v);ui.mode='stamp';hud();return}
 if(k==='rule'||k==='dropRule'||k==='manual'){
  if(run({kind:k,id:+v,rule:k==='rule'?readRule(state):null}))panel('automation')
  else $('article p').textContent=$('#notice').textContent
  return
 }
 if(k==='plane'){ui.plane=ui.plane?0:1;ui.fits=null;if(ui.preview)preview(ui.preview.id);hud();return}
 if(k==='shift')return panel(k)
 if(k==='layer'){
  introduce('layer')
  ui.layer=(ui.layer+1)%4
  $('[data-act=layer]').textContent=layers[ui.layer];dirty=true;hud();return
 }
 if(k==='estimate')return panel(a)
 if(k==='star'){star(v);drawRack(state);bumpStar();return}
 if(k==='bins'||k==='improve')return panel(k)
 if(k==='reserve'){
  const qty=Math.min(limit(state,+v),Number($('#target'+v).value))
  run({kind:'reserve',id:+v,qty})
  return panel('bins')
 }
 if(k==='buy'){
  const [i,q]=price(state,v)
  if(q>state.bins[i]){$('article p').textContent='Il manque '+(q-state.bins[i])+' · '+materials[i];return}
  run({kind:'upgrade',type:v});sound('buy');return panel('improve')
 }
 if(k==='close'){dialog.close();return}
 if(k==='help'||k==='settings'||k==='report'||k==='more'||k==='valve')return panel(k)
 if(k==='job')return panel(state.earned.every(Boolean)?state.tier===2?'city':'report':a)
 if(k==='stock'){reset();ui.socket=null;return panel('stock')}
 if(k==='links'){return panel('links')}
 if(k==='replace'){ui.replace=true;ui.socket=id;return panel('stock')}
 if(k==='save'&&localStorage.getItem('infinitum-industrie-31'+v))return panel('overwrite:'+v)
 if(k==='save'||k==='overwrite'){
  try{save(state,v);panel('settings');$('article p').textContent='Variante '+v+' archivée sur cet appareil.'}catch{notice('Archivage impossible.')}
  return
 }
 dialog.close()
 if(k==='pick'||k==='connect'){
  const socket=ui.socket,replacing=ui.replace
  reset();ui.socket=null;ui.type=v
  if(k==='pick'){
   ui.mode='place';ui.replace=replacing
   if(socket!=null)preview(socket)
  }else{ui.mode='link';ui.selected=id}
 }else if(k==='confirm')confirm()
 else if(k==='orient'){ui.dir=(ui.dir+1)%4;ui.fits=null;if(ui.preview)preview(ui.preview.id)}
 else if(k==='zoom')camera.focus(id)
 else if(k==='repeat'){ui.repeat=!ui.repeat}
 else if(k==='copy'||k==='group'){
  const group=new Set([id])
  if(k==='group')for(const i of group)for(const e of graph.edges)if(e.a===i||e.b===i)group.add(i===e.a?e.b:e.a)
  const p=plan(state,[...group]);reset();ui.plan=p;ui.mode='stamp'
 }
 else if(k==='move'){ui.mode='move';ui.dir=n.dir}
 else if(k==='lift')run({kind:'lift',id},id)
 else if(k==='ratio')run({kind:'shift',id,ratio:+v},id)
 else if(k==='rotate')run({kind:'rotate',id},id)
 else if(k==='remove')run({kind:'remove',id})
 else if(k==='cut')run({kind:'unlink',index:+v},id)
 else if(k==='toggle')toggle(id)
 else if(k==='priority')run({kind:'priority',id},id)
 else if(k==='speed')run({kind:'valve',id,speed:+v},id)
 else if(k==='cancel')reset()
 else if(k==='power'){
  const s=structuredClone(state),motors=Object.values(s.nodes).filter(v=>parts[v.type].source)
  if(!motors.length)return notice('Installe un moteur depuis Ajouter.')
  const on=!motors.some(n=>n.on)
  for(const n of motors)n.on=on
  if(s.rules?.length){s.manual=!on;if(!on)notice('Règles suspendues · Démarrer pour reprendre')}
  commit(s);sound(on?'start':'stop')
 }else if(k==='undo'&&undo.length){state=undo.pop();reset();ready();persist();camera.home()}
 else if(k==='clear')run({kind:'clear'})
 else if(k==='starter'||k==='blank'||k==='load'){
  try{commit(k==='starter'?starter():k==='blank'?empty():load(v));camera.home()}catch{notice('Impossible de reprendre cette variante.')}
 }else if(k==='deliver'){
  const next=structuredClone(state)
  if(deliver(next,+v)){commit(next);reward()}
 }else if(k==='next'){run({kind:'next'});notice('Nouvelles commandes · touche chaque chantier pour découvrir son besoin.')}
 else if(k==='mute'){muted=!muted;audio();persist()}
 else if(k==='home'){camera.home();reset()}
 else if(k==='plus'||k==='minus')camera.zoom(k==='plus'?1.25:.8)
 else if(k==='free'){
  camera.v.free=!camera.v.free;document.body.classList.toggle('free',camera.v.free)
  camera.home();reset()
 }
 dirty=true;hud()
}
function bumpStar(){
 document.querySelectorAll('.tile button[data-act^="star:"]').forEach(b=>{
  const pinned=favorite(b.dataset.act.split(':')[1])
  b.textContent=pinned?'★':'☆'
  b.setAttribute('aria-pressed',String(pinned))
 })
}
function choose(type,repeat=true){
 reset()
 Object.assign(ui,{mode:'place',type,repeat})
}
function port(action,id){
 if(action==='start'){
  if(id==null||!state.nodes[id]||ui.mode)return false
  reset();ui.selected=id;ui.mode='link';ui.type=parts[state.nodes[id].type].only?'wire':'shaft';return true
 }
 if(action==='cancel'||id==null||id===ui.selected){if(action!=='move')reset();return}
 if(action==='end'&&!state.nodes[id]){reset();return}
 const a=parts[state.nodes[ui.selected].type],b=parts[state.nodes[id]?.type]
 ui.type=a.electric&&b?.electric?'wire':Math.abs(id-ui.selected)===7||Math.abs(id-ui.selected)===1?'shaft':'belt'
 if(ui.preview?.id!==id)preview(id)
 if(action==='end')confirm()
}
rackControl(camera,choose,id=>{if(id!=null&&ui.preview?.id!==id)preview(id)},id=>{
 if(id==null){reset();return}
 preview(id);confirm()
})
function audio(){
 silence(muted)
 $('header [data-act=mute]').innerHTML=icon(muted?'off':'mute')
}
function reward(){
 const s=state
 if(dialog.open&&page==='report')panel('report')
 sound('restored')
 notice(s.earned.every(Boolean)?'Chantiers terminés · ouvre le bilan':s.history.at(-1).name+' · chantier restauré')
 persist()
}
for(const event of ['pointerdown','keydown','touchend'])document.addEventListener(event,unlock,{passive:true})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(!b)return
 if(!/^(power|mute|toggle|confirm|rotate|remove|buy|restore|deliver|speed|ratio|expand|cloneArea|nextRecord)(:|$)/.test(b.dataset.act))sound('click')
 act(b.dataset.act)
})
document.addEventListener('keydown',e=>{
 if(dialog.open)return
 const a={Escape:camera.v.free?'free':'cancel','0':'home','+':'plus','-':'minus'}[e.key]
 if(a)act(a)
})
let hiddenAt=0
function frame(t){
 if(document.hidden){requestAnimationFrame(frame);return}
 const elapsed=Math.min(1,Math.max(0,(t-last)/1000))
 last=t
 const before=state.serial
 const motor=Object.values(state.nodes).find(n=>parts[n.type].source&&n.on)
 for(let rest=elapsed;rest>0;rest-=1/30)report=tick(state,graph,Math.min(rest,1/30))
 if(before!==state.serial)reward()
 ambience(state.nodes,dialog.open&&['city','district','lines'].includes(page.split(':')[0]),state.done[1])
 if(motor&&first){first=false;try{localStorage.setItem('industrie-help','1')}catch{}}
 if(t>nextHUD||dirty){hud();nextHUD=t+220}
 if(!dialog.open&&!document.hidden){
  const cv=camera.layout(innerWidth,innerHeight)
  const key=JSON.stringify(cv)
  if(dirty||key!==frame.previous||motor||report.local.used||state.parcels.length||state.tier||Object.values(state.nodes).some(n=>n.rpm)){
   if(draw(state,graph,{...ui,first,free:camera.v.free,report},cv,camera.project,t/1000)){dirty=false;frame.previous=key}
  }
 }
 requestAnimationFrame(frame)
}
ready();audio();hud()
makeScene($('#bench'),$('#glass'),thumbs=>{images(thumbs);drawRack(state)}).then(render=>{
 draw=render;$('#loading').hidden=true;last=performance.now()
 if(!prefs.started){prefs.started=true;saveGuide();panel('welcome')}
 if(state.returned){notice('Reprise · '+state.returned+' s simulées');delete state.returned}
 requestAnimationFrame(frame)
}).catch(e=>{console.error(e);$('#loading').innerHTML='Vérifie WebGL 2 ou recharge la page. <a href="./">Campagne</a>'})
setInterval(()=>{if(!document.hidden)persist()},4000)
addEventListener('pagehide',()=>{if(!hiddenAt)persist()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hiddenAt=Date.now();persist()}
 else if(hiddenAt){
  state.savedAt=hiddenAt;hiddenAt=0
  const seconds=resume(state,Date.now())
  last=performance.now();ready();persist()
  if(seconds)notice('Reprise · '+seconds+' s simulées')
 }
})
const updater=updates(persist)
