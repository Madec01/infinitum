import {move} from '../camera.js'
import {x,y,slots} from './parts.js'
export const pitch=Math.atan2(1320,875)
const sin=Math.sin(pitch),cos=Math.cos(pitch)
export const xyz=id=>[(x(id)-3)*54,(y(id)-2.5)*54]
export function controls(el,tap,drag,release,valve,port){
 const hand=new Map(),v={zoom:1,x:0,y:0,angle:-.07,free:false}
 let frame,down,turning=false,held=false,linking=false,moved=false,timer,focus
 function home(){Object.assign(v,{zoom:1,x:0,y:0,angle:-.07});focus=null}
 function layout(w,h){
  const area=document.querySelector('#space').getBoundingClientRect()
  const a=Math.abs(Math.cos(v.angle)),b=Math.abs(Math.sin(v.angle))
  const width=486*a+451*b,height=(486*b+451*a)*sin+122*cos
  const scale=Math.min(area.width/width,area.height/height)
  frame={x:area.x+area.width/2,y:area.y+area.height/2,halfW:width*scale/2,halfH:height*scale/2,scale}
  if(focus!=null){
   const [px,py]=project(focus,8)
   move(v,frame,Math.max(v.zoom,Math.min(1.65,68/(54*scale)))/v.zoom,px,py,frame.x-px,frame.y-py)
   focus=null
  }
  return {w,h,cx:frame.x+v.x,cy:frame.y+v.y,u:scale*v.zoom,angle:v.angle}
 }
 function project(id,z=0){
  const [a,b]=xyz(id),c=Math.cos(v.angle),s=Math.sin(v.angle),u=frame.scale*v.zoom
  return [frame.x+v.x+u*(a*c-b*s),frame.y+v.y+u*((a*s+b*c)*sin-z*cos)]
 }
 function pick(p){
  let nearest=null,best=Infinity
  if(frame)for(const id of slots){
   const [a,b]=project(id,5)
   const d=Math.hypot(p.x-a,(p.y-b)/sin)
   if(d<best&&d<frame.scale*v.zoom*36){best=d;nearest=id}
  }
  return nearest
 }
 function zoom(f,p=frame,dx=0,dy=0){
  if(frame)move(v,frame,f,p.x,p.y,dx,dy)
 }
 function center(){
  const [a,b]=hand.values()
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))}:a
 }
 el.onpointerdown=e=>{
  if(e.button||hand.size>=2)return
  el.setPointerCapture(e.pointerId)
  hand.set(e.pointerId,{x:e.clientX,y:e.clientY})
  down=center();moved=hand.size>1
  clearTimeout(timer)
  if(linking){port('cancel');linking=false}
  if(held){release(null);held=false}
  if(turning){valve('cancel');turning=false}
  if(!moved&&!v.free&&frame&&valve('start',down,project,frame.scale*v.zoom)){
   turning=true;return
  }
  if(!moved&&!v.free)timer=setTimeout(()=>{const id=pick(down);held=id!=null&&drag(id,true)},330)
 }
 el.onpointermove=e=>{
  if(!hand.has(e.pointerId))return
  const old=center()
  hand.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const now=center()
  if(!moved&&Math.hypot(now.x-down.x,now.y-down.y)<5)return
  clearTimeout(timer)
  const from=moved?old:down
  moved=true
  if(turning){valve('slide',now.x-down.x);return}
  if(held){drag(pick(now),false);return}
  if(!linking&&hand.size===1&&!v.free&&from===down)linking=port('start',pick(down))
  if(linking){port('move',pick(now));return}
  if(hand.size===1&&v.zoom<=1)v.angle+=(from.x-now.x)/210
  else zoom(from.d?now.d/from.d:1,from,now.x-from.x,now.y-from.y)
 }
 function end(e){
  if(!hand.delete(e.pointerId))return
  clearTimeout(timer)
  if(hand.size)return
  const id=e.type==='pointerup'?pick({x:e.clientX,y:e.clientY}):null
  if(turning){turning=false;valve(e.type==='pointerup'?moved?'set':'tap':'cancel');return}
  if(linking){linking=false;port('end',id);return}
  if(held)release(id)
  else if(!moved&&!v.free&&id!=null)tap(id)
  held=false
 }
 el.onpointerup=el.onlostpointercapture=el.onpointercancel=end
 el.addEventListener('wheel',e=>{
  e.preventDefault()
  const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  zoom(Math.exp(-Math.max(-220,Math.min(220,d))*.002),{x:e.clientX,y:e.clientY})
 },{passive:false})
 addEventListener('resize',home)
 return {v,layout,pick,home,zoom,project,focus:id=>{focus=id}}
}
