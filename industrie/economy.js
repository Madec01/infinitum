import {parts,links,orders} from './parts.js'
export const materials=['Minerai','Lingots','Pièces','Modules']
export const products=['drill','furnace','press','assembly']
export const recipe={
 drill:[0,0,4],furnace:[1,2,1],press:[2,1,3],assembly:[3,3,1]
}
export const tech={
 motor:['Chaudière renforcée','+12 W par moteur',2,4,4],
 bearings:['Paliers usinés','−20 % de pertes par liaison',2,6,3],
 press:['Double matrice','+1 lingot traité par frappe',3,2,3],
 drill:['Couronne diamantée','+2 minerais par tour',1,5,4],
 furnace:['Creuset double','+1 lingot par coulée, avec ses intrants',2,7,3],
 assembly:['Bras articulé','+1 module assemblé par cycle, avec ses intrants',3,3,3],
 dynamo:['Bobines de cuivre','+8 % de conversion, dans la limite de l’arbre',3,2,3],
 belt:['Convoyeur rapide','+50 % de vitesse et +2 colis simultanés',1,4,5],
 battery:['Cellules en parallèle','+150 J par batterie',2,6,4],
 warehouse:['Réserve agrandie','Double la place dans les magasins',3,3,6]
}
export const cost=t=>parts[t]?.cost||[2,1]
export function initialEconomy(){
 return {bins:[0,2,4,0],owned:{},levels:{},reserve:[0,0,6,0],gross:[0,0,0,0],inputs:[0,0,0,0],spent:[0,0,0,0],window:[],age:0}
}
export const limit=(s,i)=>[180,90,120,60][i]*2**(s.levels.warehouse||0)*(s.city?.[0]?1.5:1)
export function pay(s,i,qty){
 if(s.bins[i]<qty)throw Error('Il manque '+(qty-s.bins[i])+' · '+materials[i])
 s.bins[i]-=qty;s.spent[i]+=qty
}
export function equipment(s){
 const used={}
 for(const area of [s,...(s.others||[])]){
  for(const n of [...Object.values(area.nodes),...area.edges])used[n.type]=(used[n.type]||0)+1
 }
 return used
}
export function acquire(s){
 for(const [t,num] of Object.entries(equipment(s))){
  const p=parts[t]||links[t]
  if(!p)throw Error('Pièce inconnue')
  if(p.unlock!=null&&!s.done[p.unlock])throw Error('Technologie verrouillée')
  const needed=num-p.stock-(s.owned[t]||0)
  if(needed>0){
   const [index,qty]=cost(t)
   pay(s,index,qty*needed)
   s.owned[t]=(s.owned[t]||0)+needed
  }
 }
}
export function price(s,t){
 const [,,index,base,max]=tech[t],level=s.levels[t]||0
 return [index,base*(level+1),level>=max]
}
export function improve(s,t){
 const [i,qty,max]=price(s,t)
 if(max)throw Error('Palier maximal')
 pay(s,i,qty)
 s.levels[t]=(s.levels[t]||0)+1
 s.upgrade=s.levels.motor||0
}
export function batch(s,t){
 const [out,need,count]=recipe[t]
 const level=s.levels[t]||0
 return [out,need*(level+1),t==='drill'?count+2*level+(s.city?.[1]?2:0):count*(level+1)]
}
export function produce(s,g,dt,book,pending){
 const levels=s.levels,conveyor=1+(levels.belt||0)*.5
 for(const p of s.parcels){
  p.progress+=dt*conveyor*((s.km?.[0]||0)>=5?4/3:1)/(1.2+Math.min(s.site||0,5)*.24)
  if(p.progress>=1){
   pending[p.out]-=p.qty;s.freight=(s.freight||0)+1
   s.gross[p.out]+=p.qty;s.bins[p.out]+=p.qty
   if(p.out===2)book.made+=p.qty
  }
 }
 if(s.parcels.length)s.parcels=s.parcels.filter(p=>p.progress<1)
 for(const i of g.ids){
  const n=s.nodes[i],t=n.type
  if(!recipe[t])continue
  const [out,need,count]=batch(s,t)
  const rpm=Math.abs(n.rpm)
  const reserved=pending[out]
  n.fault=!n.on?'En pause':n.blocked?'Couple insuffisant':rpm<.1?'Arbre arrêté':
   need&&s.bins[out-1]<need?'Manque · '+materials[out-1]:
   need&&s.bins[out-1]-need<s.reserve[out-1]?'Seuil protégé · '+materials[out-1]:
   s.bins[out]+reserved+count>limit(s,out)?'Stock plein':
   s.parcels.length>=5+(levels.belt||0)*2+(s.city?.[5]?2:0)?'Convoyeur saturé':''
  const cycles=Math.min(120,rpm)*(t==='assembly'&&s.city?.[3]?1.25:1)
  n.rate=n.fault?0:cycles*count
  if(n.fault)continue
  n.stroke+=cycles*dt/60
  if(n.stroke>=1){
   n.stroke-=1
   if(need){s.bins[out-1]-=need;s.inputs[out-1]+=need}
   pending[out]+=count
   s.parcels.push({from:i,progress:0,out,qty:count})
  }
 }
 s.stock=s.bins[2]
}
export function samples(s,dt){
 s.age+=dt
 const last=s.window.at(-1)
 if(!last||s.age-last.time>=1){
  s.window.push({time:s.age,bins:[...s.bins]})
  if(s.window.length>61)s.window.shift()
 }
}
export function net(s,i){
 const first=s.window[0]
 return !first||s.age-first.time<1?0:Math.round((s.bins[i]-first.bins[i])*60/(s.age-first.time))
}
