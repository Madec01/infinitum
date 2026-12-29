// Orthographic projection. Keep the deck and the upper machinery inside the
// unobstructed area, including at the widest diagonal during rotation.
export function fit(left,top,right,bottom,angle){
 const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle))
 const width=2*(240*c+224*s)
 const depth=240*s+224*c
 const up=Math.max(.579*depth+.817*80,.579*(215*s+55*c)+.817*118)
 const down=.579*depth+.817*65
 const scale=Math.min(Math.max(1,right-left)/width,Math.max(1,bottom-top)/(up+down))
 return {x:(left+right)/2,y:(top+bottom)/2+(up-down)*scale/2,scale,
  halfW:width*scale/2,halfH:(up+down)*scale/2}
}
const clamp=(v,n)=>Math.max(-n,Math.min(n,v))
export function move(view,frame,factor,x,y,dx=0,dy=0){
 const zoom=Math.max(.55,Math.min(4,view.zoom*factor))
 const k=zoom/view.zoom
 // Keep the material point under the fingers stationary as their distance changes.
 view.x=clamp(view.x*k+(x-frame.x)*(1-k)+dx,frame.halfW*Math.max(0,zoom-1))
 view.y=clamp(view.y*k+(y-frame.y)*(1-k)+dy,frame.halfH*Math.max(0,zoom-1))
 view.zoom=zoom
}
export function cameraControls(canvas,onTap){
 const view={zoom:1,angle:-.12,x:0,y:0,free:false}
 let frame,origin,dragged=false
 const pointers=new Map()
 const aim=document.querySelector('#aim')
 const free=document.querySelector('[data-do=free]')
 function home(){
  Object.assign(view,{zoom:1,angle:-.12,x:0,y:0})
 }
 function adjust(factor,x=frame?.x,y=frame?.y,dx=0,dy=0){
  if(frame)move(view,frame,factor,x,y,dx,dy)
 }
 function action(k){
  if(k==='home')home()
  if(k==='plus'||k==='minus')adjust(k==='plus'?1.25:.8)
  if(k==='free'){
   view.free=!view.free
   document.body.classList.toggle('free',view.free)
   free.setAttribute('aria-pressed',String(view.free))
   free.querySelector('span').textContent=view.free?'Retour':'Vue libre'
   home()
  }
 }
 function gesture(){
  const [a,b]=pointers.values()
  if(!b)return {...a,d:0}
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 function down(e){
  if(e.button!==0||pointers.size>=2)return
  e.currentTarget.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  origin=gesture()
  dragged=pointers.size===2
 }
 function motion(e){
  if(!pointers.has(e.pointerId))return
  const prev=gesture()
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const next=gesture()
  if(!dragged&&Math.hypot(next.x-origin.x,next.y-origin.y)<5)return
  const from=dragged?prev:origin
  dragged=true
  if(pointers.size===1&&view.zoom<=1)view.angle+=(from.x-next.x)/200
  else adjust(from.d?next.d/from.d:1,from.x,from.y,next.x-from.x,next.y-from.y)
 }
 function end(e){
  if(!pointers.delete(e.pointerId))return
  if(pointers.size){dragged=true;return}
  if(!dragged&&e.type==='pointerup'&&e.currentTarget===canvas&&!view.free)onTap(e)
 }
 for(const element of [canvas,aim]){
  element.onpointerdown=down
  element.onpointermove=motion
  element.onpointerup=element.onpointercancel=element.onlostpointercapture=end
  element.addEventListener('wheel',e=>{
   e.preventDefault()
   const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
   adjust(Math.exp(-clamp(dy,220)*.002),e.clientX,e.clientY)
  },{passive:false})
 }
 aim.onclick=e=>{if(dragged&&e.detail)e.stopPropagation()}
 addEventListener('resize',home)
 addEventListener('keydown',e=>{
  if(document.querySelector('dialog').open||e.ctrlKey||e.metaKey||e.altKey)return
  const key={'+':'plus','=':'plus','-':'minus','0':'home',Escape:view.free?'free':null}[e.key]
  if(key){e.preventDefault();action(key)}
 })
 function layout(w,h){
  const controls=document.querySelector('aside').getBoundingClientRect()
  const footer=document.querySelector('footer').getBoundingClientRect()
  const story=document.querySelector('main').getBoundingClientRect()
  const side=h<=540||w>950
  const margin=Math.max(9,Math.min(w,h)*.022)
  let left=margin,top=margin,right=w-margin,bottom=h-margin
  if(side)right=controls.left-10
  else bottom=controls.top-10
  if(!view.free){
   if(h<=540){left=story.right+10;top=54}
   else top=story.bottom+12
   bottom=Math.min(bottom,footer.top-12)
  }
  if(side&&h>540)left=w-right
  frame=fit(left,top,right,bottom,view.angle)
  return {...frame,x:frame.x+view.x,y:frame.y+view.y}
 }
 return {view,layout,action,home}
}
