import {fresh,advance} from './sim.js'
const key='madec.infinitum.save',backup=key+'.previous'
export function restore(){
 for(const id of [key,backup]){
  try{
   let raw=JSON.parse(localStorage.getItem(id))
   if(!raw?.rings||raw.v>1)continue
   const base=fresh()
   const s={...base,...raw,v:1,stock:{...base.stock,...raw.stock},rule:{...base.rule,...raw.rule}}
   if(!valid(s))continue
   let now=Date.now(),dt=now-s.date
   const before={...s.stock}
   if(dt>0){advance(s,Math.min(dt,86400000));s.date=now}
   return {s,dt,before}
  }catch{}
 }
 return {s:fresh(),dt:0}
}
function valid(s){
 return Number.isFinite(s.date)&&Number.isFinite(s.t)&&s.rings.length>=2&&s.rings.every(r=>r.slots.length===4&&(!r.period||r.period>=500&&r.next>s.t))&&(!s.parent||s.parentNext>s.t&&s.mother?.length===2)&&Object.values(s.stock).every(n=>Number.isFinite(n)&&n>=0)
}
export function save(s){
 if(!valid(s))throw Error('État invalide')
 const raw=localStorage.getItem(key)
 try{if(raw&&valid(JSON.parse(raw)))localStorage.setItem(backup,raw)}catch{}
 localStorage.setItem(key,JSON.stringify(s))
}
export function lock(callback){
 if(navigator.locks)navigator.locks.request(key,{ifAvailable:true},l=>callback(Boolean(l)))
 else callback(true)
}
