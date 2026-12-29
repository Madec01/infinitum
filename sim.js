import {recipes,upgrades} from './content.js'
export function ring(key,pos=0,period=0){
 return {slots:[key,null,null,null],pos,period,dir:1,next:period}
}
export function fresh(){
 return {v:1,seed:71,log:[],t:0,date:Date.now(),rings:[ring('iron',3),ring('furnace')],stations:[0],bins:[0,0,0,0],stock:{ingot:0,plate:0,plank:0,glass:0,wire:0,energy:100,science:0,core:0},rule:{enabled:false,low:20,high:50,metric:'plate',last:'En attente',safe:true},mode:'direct',focus:'motor',stats:{},history:[],attempts:0,useful:0}
}
export const at=(r,p=0)=>(p-r.pos+4)%4
export const cap=(s,k)=>k==='energy'?(s.battery?300:100):s.storage?1000:100
export const ready=(s,id)=>Object.entries(upgrades[id][1]).every(([k,n])=>s.stock[k]>=n)
export function buy(s,id){
 if(s[id]||!ready(s,id)||id!=='motor'&&!s.motor||id==='bin'&&!s.press||id==='parent'&&(!s.press||!s.storage))return false
 for(let [k,n] of Object.entries(upgrades[id][1]))change(s,k,-n,true)
 s[id]=true
 if(id==='motor')speed(s,0,2000)
 if(id==='station')s.stations.push(1)
 if(id==='press')s.rings.push(ring('press'))
 if(id==='bin')s.mode='bac'
 if(id==='parent'){s.mother=[ring('module',0,4000),ring('reactor',0,4000)];s.parentNext=s.t+4000;s.running=true}
 return true
}
export function speed(s,i,ms){
 const r=s.rings[i];r.period=ms;r.next=s.t+ms
 if(s.link&&i===0)Object.assign(s.rings[1],{period:ms,next:r.next,dir:r.dir})
}
export function change(s,k,n,purchase=false){
 const delta=Math.min(cap(s,k)-s.stock[k],Math.max(-s.stock[k],n))
 s.stock[k]+=delta
 if(delta){s.history.push([s.t,k,delta,purchase]);s.stats[k]=(s.stats[k]||0)+Math.max(0,delta)}
 return delta
}
export function rate(s,k,sign=0,production=false){
 return s.history.reduce((a,[t,key,n,purchase])=>a+((!production||!purchase)&&key===k&&t>s.t-60000&&(!sign||Math.sign(n)===sign)?n:0),0)
}
export function line(s,p=0){
 const [a,b,c]=s.rings.map(r=>r.slots[at(r,p)])
 const out=recipes[a]?.[0]===b?recipes[a][1]:null
 const blocked=p!==0&&(s.off||s.auto&&s.rule.enabled&&s.rule.safe&&s.stock.energy<cap(s,'energy')*.15)
 return {a,b,c,out,blocked}
}
function regulate(s){
 const r=s.rule
 if(!s.auto||!r.enabled)return
 const n=s.stock[r.metric],key=n>r.high?'copper':n<r.low?'iron':null
 if(!key)return
 let i=at(s.rings[0]),j=at(s.rings[1])
 if(s.rings[0].slots[i]===key&&s.rings[1].slots[j]===recipes[key][0])return
 s.rings[0].slots[i]=key;s.rings[1].slots[j]=recipes[key][0]
 r.last=Math.floor(s.t/1000)+' s · '+n+' → '+(key==='iron'?'fer':'cuivre')
}
export function work(s,p=0,manual=false,feed=true,assemble=true){
 const {a,b,c,out,blocked}=line(s,p)
 const cost=manual||out==='energy'?0:(p!==0?1:0)+(s.press?1:0)
 if(!manual&&blocked)return 'Poste suspendu'
 if(cost>s.stock.energy)return 'Panne · actionnez la manivelle'
 const bin=s.mode==='bac', press=c==='press'&&assemble
 let result='',reason=!a?'Aucun gisement':!b?'Outil absent':'Outil incompatible'
 s.attempts++
 if(feed&&out){
  if(out==='ingot'&&bin){
   if(s.bins[p]<2){s.bins[p]++;result='bin'}else reason='Bac plein'
  }else{
   const k=out==='ingot'&&press?'plate':out
   if(change(s,k,k==='energy'?35:1))result=k
   else reason='Stock plein'
  }
 }
 if(bin&&press&&s.bins[p]&&change(s,'plate',1)){s.bins[p]--;result='plate'}
 if(result){
  s.useful++;change(s,'energy',-cost)
  return result
 }
 return reason
}
export function advance(s,dt){
 const end=s.t+Math.max(0,Math.floor(dt))
 let last
 for(;;){
  let t=s.parent?s.parentNext:Infinity
  for(const r of s.rings)if(r.period)t=Math.min(t,r.next)
  if(t>end)break
  s.t=t
  let feed=false,assemble=false
  s.rings.forEach((r,i)=>{
   if(r.period&&r.next===t){r.pos=(r.pos+r.dir+4)%4;r.next+=r.period;if(i===2)assemble=true;else feed=true}
  })
  if(feed||assemble){
   regulate(s)
   for(const p of s.stations){
    let result=work(s,p,false,feed,assemble||!s.rings[2]?.period)
    if(!p||result in s.stock)last=result
   }
   if(s.focus==='science'&&s.stock.energy>=2&&s.stock.science<cap(s,'science')){change(s,'energy',-2);change(s,'science',1)}
  }
  if(s.parent&&t===s.parentNext){
   s.parentNext+=4000
   if(s.running){
    for(const r of s.mother)r.pos=(r.pos+1)%4
    if(s.stock.plate>=2&&s.stock.energy>=3&&change(s,'core',1)){change(s,'plate',-2);change(s,'energy',-3);last='core'}
   }
  }
  if(s.history.length>1000)s.history=s.history.filter(h=>h[0]>t-60000)
 }
 s.t=end
 while(s.history.length&&s.history[0][0]<=end-60000)s.history.shift()
 return last
}
export function demo(){
 const s=fresh()
 for(const id of ['motor','station','press','storage','battery','auto']){
  Object.assign(s.stock,upgrades[id][1]);buy(s,id)
 }
 Object.assign(s.stock,{plate:612,science:30,energy:250,ingot:14})
 s.rings[0].slots=['iron','iron','coal','iron']
 s.rings[1].slots=['furnace','furnace','generator','furnace']
 s.rings[2].slots.fill('press')
 s.rings[0].pos=0;s.link=true;speed(s,0,2000)
 s.history=[]
 return s
}
