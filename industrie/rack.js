import {parts,remaining} from './parts.js'
const key='industrie-favoris'
let list=['drill','furnace','press','assembly','g40','g20']
try{list=JSON.parse(localStorage.getItem(key))||list}catch{}
export const favorite=t=>list.includes(t)
export function star(t){
 list=favorite(t)?list.filter(k=>k!==t):[t,...list].slice(0,6)
 try{localStorage.setItem(key,JSON.stringify(list))}catch{}
}
const thumbs={}
export function picture(t){return '<img alt="" draggable="false" src="'+(thumbs[t]||'icon192.png')+'">'}
export function images(source){Object.assign(thumbs,source)}
export function drawRack(s){
 const rack=document.querySelector('#rack')
 rack.innerHTML=list.map(t=>'<button title="'+parts[t].name+'" aria-label="'+parts[t].name+'" data-part="'+t+'" '+(parts[t].unlock!=null&&!s.done[parts[t].unlock]?'disabled':'')+'>'+picture(t)+'<span>'+parts[t].name.replace('Roue · ','').replace(' dents',' d').split(' à ')[0]+'</span></button>').join('')
}
export function rackControl(camera,choose,hover,drop){
 const r=document.querySelector('#rack')
 let touch
 r.onpointerdown=e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled||touch)return
  touch={id:e.pointerId,x:e.clientX,y:e.clientY,type:b.dataset.part}
  r.setPointerCapture(e.pointerId)
 }
 r.onpointermove=e=>{
  if(e.pointerId!==touch?.id)return
  if(!touch.drag&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>6){
   choose(touch.type,false);touch.drag=true
  }
  if(touch.drag)hover(camera.pick({x:e.clientX,y:e.clientY}))
 }
 r.onpointerup=e=>{
  if(e.pointerId!==touch?.id)return
  if(touch.drag)drop(camera.pick({x:e.clientX,y:e.clientY}))
  else choose(touch.type)
  touch=null
 }
 r.onpointercancel=()=>{touch=null}
 r.onclick=e=>{if(!e.detail&&e.target.closest('button'))choose(e.target.closest('button').dataset.part)}
}
