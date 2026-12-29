// Fixed 100 ms clock. Wheel phases count millionths of a turn.
// A crossing is resolved once, even when several teeth pass in a tick.
export const unit=1000000
export const labels={iron:'Fer',furnace:'Four',ingot:'Lingot',plate:'Plaque',wire:'Fil',energy:'Charge',bot:'Robot',seed:'Graine',star:'Étoile',crystal:'Cristal',coil:'Bobine',copper:'Cuivre',press:'Presse',turbine:'Turbine',garden:'Serre',wood:'Bois',robot:'Bras',module:'Usine',core:'Réacteur'}
export const sites={
 forge:['Fonderie','iron','furnace','ingot',{},'Le fer rencontre le four. Chaque contact livre deux lingots.'],
 cable:['Câblerie','copper','coil','wire',{plate:12,ingot:30},'Le cuivre devient du fil. Le convoyeur livre les bobines à la fonderie.'],
 grove:['Distillerie','wood','garden','seed',{wire:20,plate:30},'Les graines alimentent les moteurs biologiques. Le circuit d’eau abaisse la température du réseau.'],
 hydro:['Centrale','crystal','turbine','energy',{wire:35,plate:55},'Les turbines fournissent des charges pour les entraînements électriques.'],
 lab:['Robotique','plate','robot','bot',{wire:80,plate:120},'Un robot consomme 2 plaques et 3 fils. Les bras montent les pièces par contact.'],
 cosmos:['Forge stellaire','module','core','star',{plate:1000,bot:150,energy:250},'La fille reste active. Chaque étoile consomme 8 plaques, 1 robot et 3 charges.']
}
export const machines={
 press:['Presse',4,{ingot:12},'Transforme 1 lingot en plaque au contact du four.'],
 fan:['Ventilateur',2,{ingot:18},'Dissipe 26 °C supplémentaires à plein régime.'],
 dynamo:['Turbine thermique',3,{plate:8},'Au-dessus de 45 °C, récupère une charge à chaque contact.'],
 drill:['Extracteur',3,{ingot:22},'Ajoute une unité par contact de la paire principale.'],
 spin:['Centrifugeuse',5,{wire:15},'À partir de 40 tr/min, sépare des cristaux rares.'],
 storage:['Volant d’inertie',2,{plate:15},'Recharge la surpuissance deux fois plus vite.']
}
export const drives={
 spring:['Ressort',0,{},'Entraînement permanent.'],
 steam:['Vapeur',6,{plate:10},'Utilise la chaleur du four à partir de 40 °C.'],
 bio:['Biocarburant',12,{seed:12},'Une graine toutes les 5 secondes.'],
 electric:['Électrique',18,{wire:24},'Une charge toutes les 5 secondes.'],
 fusion:['Fusion',36,{crystal:25,bot:8},'Fonctionne sous 85 °C. Dégage plus de chaleur.'],
 gravity:['Gravité',25,{star:10},'Récupère 4 kW par roue auxiliaire.'],
 time:['Temporel',45,{star:100},'Double la vitesse du temps local.']
}
export const projects=[
 ['Pont suspendu',{plate:25,wire:15},'Double la capacité des convoyeurs.'],
 ['Tour de transmission',{plate:65,wire:50,energy:25},'Ajoute 4 kW à tous les moteurs.'],
 ['Dirigeable',{plate:160,wire:100,bot:25,seed:80},'Débloque la compression et la forge stellaire.'],
 ['Station orbitale',{star:50,bot:60},'Multiplie par deux la production stellaire.'],
 ['Sphère de Dyson',{star:500,crystal:100},'Irradie tout le réseau de 50 kW supplémentaires.']
]
export const discoveries=[
 ['Alliage solaire',{crystal:8,wire:30},'Les presses produisent deux plaques par lingot.'],
 ['Paliers magnétiques',{energy:80,wire:45},'Réduit la consommation mécanique de 20 %.'],
 ['Régulateur',{bot:15,seed:80},'Déclenche automatiquement la surpuissance à pleine charge sous 65 °C.']
]
export const ports=[[60,-86.4],[60,86.4],[-60,-86.4],[-60,86.4]]
export function pole(id,place){
 return {id,place,phase:500000,speed:1,motor:1,drive:'spring',unlocked:['spring'],slots:1,ratio:1,heat:24,boost:0,charge:100,parts:[null,null,null,null],off:false,fuel:0,buffer:0,transit:0,combo:0,resonance:0,total:0,last:0}
}
export function fresh(){
 const stock=Object.fromEntries(['ingot','plate','wire','seed','energy','bot','crystal','star'].map(k=>[k,0]))
 return {v:2,date:Date.now(),tick:0,remainder:0,poles:[pole('forge',0)],stock,made:{...stock},reserve:true,projects:0,stage:0,tech:[],log:[]}
}
export const era=s=>s.poles.some(p=>p.id==='cosmos')?2:s.poles.length>1?1:0
export const can=(s,c)=>Object.entries(c).every(([k,n])=>s.stock[k]>=n)
const active=(p,k)=>p.parts.some(v=>v?.type===k&&v.on)
// All pairs share the same 54-unit centre distance and module 1.8.
export const pairs=[20,24,30,36,40].map(input=>({
 input,output:60-input,ratio:input/(60-input)
}))
export const efficiency=.96
export function transmission(ratio){
 return pairs.find(pair=>pair.ratio===ratio)
}
export function power(s,p){
 let demand=7+2*(p.speed-1)+p.slots-1,extra=drives[p.drive][1]
 for(const part of p.parts)if(part?.on)demand+=machines[part.type][1]
 if(p.drive==='steam'&&p.heat<40||['bio','electric'].includes(p.drive)&&!p.fuel||p.drive==='fusion'&&p.heat>=85)extra=0
 if(p.drive==='gravity')extra+=p.parts.filter(Boolean).length*4
 const supply=10+(p.motor-1)*5+extra+(s.projects>=2?4:0)+(s.projects>=5?50:0)
 demand=demand*p.ratio*(s.tech.includes(1)?.8:1)/efficiency
 const load=demand/supply
 const nominal=15*(1+.48*(p.speed-1))*(p.boost?2.5:1)*(p.drive==='time'?2:1)*(p.hot?.55:1)
 // Above rated torque the drive slips. Excess load is dissipated as heat.
 const slip=Math.min(1,1/load)
 const inputRpm=p.off?0:nominal*slip**1.5
 const rpm=inputRpm*p.ratio
 const outputKW=p.off?0:Math.min(demand,supply)*efficiency*Math.sqrt(slip)
 const torqueGain=efficiency/p.ratio
 const ratedTorque=supply*60000/(2*Math.PI*nominal)*torqueGain
 return {supply,demand,load,rpm,inputRpm,outputKW,torqueGain,ratedTorque}
}
export function cost(p,key){
 return key==='motor'?{ingot:Math.ceil(6*1.85**(p.motor-1))}:key==='slots'?{ingot:p.slots===1?10:48}:{ingot:Math.ceil(3*1.78**(p.speed-1))}
}
export const projectCost=s=>Object.fromEntries(Object.entries(projects[s.projects]?.[1]||{}).map(([k,n])=>[k,Math.floor(n*(s.stage+1)/4)-Math.floor(n*s.stage/4)]))
export function transact(s,index,op,key,slot){
 const p=s.poles[index]
 const pay=c=>{
  if(!can(s,c))return false
  for(const [k,n] of Object.entries(c))s.stock[k]-=n
  return true
 }
 if(!p)return false
 switch(op){
 case 'speed':case 'motor':case 'slots':
  if(p[op]>=(op==='slots'?4:12)||!pay(cost(p,op)))return false
  p[op]+=op==='slots'?p.slots:1;break
 case 'part':
  if(!ports[slot]||p.parts[slot]||!machines[key]||key==='press'&&(p.id!=='forge'||slot>1)||!pay(machines[key][2]))return false
  p.parts[slot]={type:key,on:true};break
 case 'toggle':
  if(!p.parts[slot])return false
  p.parts[slot].on=!p.parts[slot].on;break
 case 'remove':
  if(!p.parts[slot])return false
  for(const [k,n] of Object.entries(machines[p.parts[slot].type][2]))s.stock[k]+=n
  p.parts[slot]=null;break
 case 'pole':
  if(!sites[key]||s.poles.some(q=>q.id===key||q.place===slot)||!(slot>=1&&slot<=6)||key==='cosmos'&&s.projects<3||!pay(sites[key][4]))return false
  s.poles.push(pole(key,slot));break
 case 'drive':
  if(!drives[key])return false
  if(!p.unlocked.includes(key)){
   if(!pay(drives[key][2]))return false
   p.unlocked.push(key)
  }
  p.drive=key;p.fuel=0;break
 case 'ratio':if(!transmission(key))return false;p.ratio=key;break
 case 'reserve':s.reserve=!s.reserve;break
 case 'clutch':p.off=!p.off;break
 case 'boost':if(p.charge<100||p.off||p.boost)return false;p.charge=0;p.boost=80;break
 case 'build':if(!projects[s.projects]||!pay(projectCost(s)))return false
  if(++s.stage===4){s.stage=0;s.projects++}break
 case 'research':if(!discoveries[key]||s.tech.includes(key)||!pay(discoveries[key][1]))return false
  s.tech.push(key);break
 default:return false
 }
 s.log.push([s.tick,index,op,key??null,Number.isFinite(slot)?slot:null]);if(s.log.length>60)s.log.shift()
 return true
}
const limit=1e9
function add(s,k,n){
 s.stock[k]=Math.min(limit,s.stock[k]+n)
 s.made[k]=Math.min(Number.MAX_SAFE_INTEGER,s.made[k]+n)
}
function produce(s,p,k,n,i,emit){
 if(!n)return
 if(p.id!=='forge'&&k===sites[p.id][3]){
  p.buffer+=n
 }else add(s,k,n)
 p.total+=n;p.last=s.tick
 if(k===sites[p.id][3]){
  p.buckets??=Array(60).fill(null)
  const sec=Math.floor(s.tick/10)
  const cell=p.buckets[sec%60]
  if(cell?.[0]===sec)cell[1]+=n
  else p.buckets[sec%60]=[sec,n]
 }
 emit?.(p,k,n,i)
}
function spendable(s,k,n){
 const nTotal=s.reserve?projects[s.projects]?.[1][k]||0:0
 const reserved=Math.floor(nTotal*(s.stage+1)/4)-Math.floor(nTotal*s.stage/4)
 return s.stock[k]>=reserved+n
}
function step(s,emit){
 s.tick++
 for(const p of s.poles){
  const k=sites[p.id][3]
  if(s.tick%30===0&&p.id!=='forge'){
   if(p.transit)add(s,k,p.transit)
   p.transit=Math.min(p.buffer,s.projects?96:48);p.buffer-=p.transit
  }
  if(p.off){p.heat+=(24-p.heat)*.01;continue}
  if(p.fuel)p.fuel--
  const fuel=p.drive==='bio'?'seed':p.drive==='electric'?'energy':null
  if(fuel&&!p.fuel&&spendable(s,fuel,1)){s.stock[fuel]--;p.fuel=50}
  if(!p.boost){
   p.charge=Math.min(100,p.charge+(active(p,'storage')?.5:.25))
   if(s.tech.includes(2)&&p.charge>=100&&p.heat<65){p.boost=80;p.charge=0}
  }
  const {rpm,load}=power(s,p)
  const target=Math.max(22,24+rpm*.75+Math.max(0,load-1)*12+(p.drive==='fusion'?20:0)-(active(p,'fan')?26:0)-(s.poles.some(q=>q.id==='grove'&&!q.off)?6:0))
  p.heat+=(target-p.heat)*.009
  if(p.heat>85)p.hot=true
  if(p.heat<76)p.hot=false
  if(p.boost)p.boost--
  if(p.resonance)p.resonance--
  const finalPhase=p.phase+Math.round(rpm*unit/600)
  const interval=unit/p.slots
  // Primary contact occurs at zero. Side taps are a quarter turn away.
  // Process every quarter-turn, including during temporal turbo.
  for(let end=(Math.floor(p.phase/250000)+1)*250000;end<=finalPhase;end+=250000){
  let hits=0
  if(Math.floor(end/interval)>Math.floor(p.phase/interval)){
   const input=p.id==='lab'?{plate:2,wire:3}:p.id==='cosmos'?{plate:8,bot:1,energy:3}:null
   if(!input||Object.entries(input).every(([name,n])=>spendable(s,name,n))){
    if(input)for(const [a,b] of Object.entries(input))s.stock[a]-=b
    let amount=(p.id==='forge'?2:1)+(active(p,'drill')?1:0)
    if(p.id==='cosmos'&&s.projects>=4)amount*=2
    produce(s,p,k,amount*(p.resonance?2:1),-1,emit);hits++
   }
  }
  for(let i=0;i<4;i++){
   const part=p.parts[i]
   if(!part?.on)continue
   const offset=i%2?750000:250000
   if(Math.floor((end+offset)/interval)===Math.floor((p.phase+offset)/interval))continue
   switch(part.type){
   case 'press':
    if(!s.stock.ingot)continue
    s.stock.ingot--;produce(s,p,'plate',s.tech.includes(0)?2:1,i,emit);break
   case 'spin':
    if(rpm<40)continue
    produce(s,p,'crystal',1,i,emit);break
   case 'dynamo':
    if(p.heat<45)continue
    produce(s,p,'energy',1,i,emit);break
   }
   hits++
  }
  if(hits>=3&&!p.resonance){p.resonance=50;p.combo++;emit?.(p,'resonance',2,-1)}
  p.phase=end
  }
  // Six output turns cover every fractional input phase in the gearbox.
  if(finalPhase>=unit)p.turns=((p.turns||0)+Math.floor(finalPhase/unit))%6
  p.phase=finalPhase%unit
 }
}
export function advance(s,ms,emit){
 const duration=Math.max(0,Math.floor(ms))+s.remainder
 const ticks=Math.floor(duration/100)
 for(let i=0;i<ticks;i++)step(s,emit)
 s.remainder=duration%100
}
export function rate(s,p){
 return p.buckets?.reduce((sum,cell)=>sum+(cell&&Math.floor(s.tick/10)-cell[0]<60?cell[1]:0),0)||0
}
export function showcase(){
 const s=fresh()
 for(const k in s.stock)s.stock[k]=2500
 for(const [i,id] of ['cable','grove','hydro','lab'].entries())transact(s,0,'pole',id,i+1)
 for(const p of s.poles)Object.assign(p,{speed:5,motor:5,slots:2})
 for(const [i,type] of ['press','press','spin','fan'].entries())transact(s,0,'part',type,i)
 s.projects=3;s.stock.star=0
 return s
}
