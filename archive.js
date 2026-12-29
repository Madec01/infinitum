import {fresh,advance} from './factory.js'
const key='madec.infinitum.archipel.v2'
export const acquire=fn=>navigator.locks?navigator.locks.request(key,{ifAvailable:true},lock=>fn(!!lock)):fn(true)
function valid(s){
 return s?.v===2&&Number.isSafeInteger(s.tick)&&Number.isFinite(s.date)&&s.poles?.length&&s.poles.every(p=>Number.isFinite(p.phase)&&p.parts?.length===4)&&Object.values(s.stock).every(Number.isFinite)
}
export function save(s){
 if(!valid(s))throw Error('État invalide')
 const raw=localStorage.getItem(key)
 try{if(raw&&valid(JSON.parse(raw)))localStorage.setItem(key+'.backup',raw)}catch{}
 localStorage.setItem(key,JSON.stringify(s))
}
export function restore(){
 for(const id of [key,key+'.backup']){
  try{
   const s=JSON.parse(localStorage.getItem(id))
   if(valid(s))return s
  }catch{}
 }
 return fresh()
}
export function catchup(s,now,emit){
 const dt=Math.max(0,now-s.date)
 advance(s,Math.min(dt,86400000),dt<600?emit:null)
 s.date=Math.max(s.date,now)
}
