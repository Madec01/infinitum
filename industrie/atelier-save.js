import {compile,starter} from './atelier.js'
const key='infinitum-industrie-31'
export function decode(data){
 const s=JSON.parse(data)
 if(s?.version!==31||!Array.isArray(s.edges)||!Array.isArray(s.goods)||!Array.isArray(s.parcels))throw Error('Atelier illisible')
 compile(s)
 return s
}
export function load(slot=''){
 const data=localStorage.getItem(key+slot)
 if(!data&&slot)throw Error('Emplacement vide')
 return data?decode(data):starter()
}
export function save(s,slot=''){
 localStorage.setItem(key+slot,JSON.stringify(s))
}
