import {normalize} from './areas.js'
import {compile,starter,tick} from './atelier.js'
const key='infinitum-industrie-31'
export function decode(data){
 const s=JSON.parse(data)
 if(s?.version!==31||!Array.isArray(s.edges)||!Array.isArray(s.goods)||!Array.isArray(s.parcels))throw Error('Atelier illisible')
 normalize(s);compile(s)
 return s
}
export function load(slot=''){
 const data=localStorage.getItem(key+slot)
 if(!data&&slot)throw Error('Emplacement vide')
 const s=data?decode(data):starter()
 if(!slot&&data&&s.savedAt){
  const elapsed=resume(s,Date.now())
  if(elapsed){save(s);s.returned=elapsed}
 }
 return s
}
export function save(s,slot=''){
 localStorage.setItem(key+slot,JSON.stringify({...s,savedAt:slot?0:Date.now(),returned:undefined}))
}

// Use the same machines, finite batteries, freight queues and material ledger as live play.
export function resume(s,now){
 const elapsed=Math.max(0,Math.min(1800,Math.floor((now-(s.savedAt||now))/1000)))
 s.savedAt=now
 if(!elapsed||![s,...(s.others||[])].some(site=>site.rules?.length&&!site.manual))return 0
 const g=compile(s)
 for(let i=0;i<elapsed*5;i++)tick(s,g,.2)
 return elapsed
}
