import {createScene,places,ports} from './workshop.js'
import {sites,labels,power} from './factory.js'
export function world(canvas,onSelect){
 const c=canvas.getContext('2d'),cam={x:0,y:0,z:1,angle:.142,height:1050}
 let w,h,scale,cy,dpr,move,view=false,selected=0,hits=[],effects=[],start,pressed=new Map(),pinch=0,scene
 const loading=document.querySelector('#loading')
 createScene(document.querySelector('#stage')).then(r=>{scene=r;loading.remove()}).catch(err=>{
  loading.innerHTML='Rendu 3D indisponible. Vérifie WebGL 2 et recharge la page. <a href="./classique.html">Mode classique</a>'
  console.error(err)
 })
 function resize(){
  w=innerWidth;h=innerHeight;dpr=Math.min(2,devicePixelRatio)
  canvas.width=w*dpr;canvas.height=h*dpr
  cy=h<550?h*.48:w<700?(h-20)/2:h*.51
  scale=Math.min(w/506,Math.max(260,h-(w<700?365:235))/417,2.4)
  if(view)overview()
 }
 function go(x,y,z,angle=cam.angle,height=cam.height){move={from:{...cam},x,y,z,angle,height,t:performance.now()}}
 function rotate(){
  view=false
  const i=cam.height===1050?0:cam.height===650?1:2
  go(...places[selected],[1.08,1.3,1][i],[-.32,.48,.142][i],[650,450,1050][i])
 }
 function overview(){view=true;go(0,0,Math.min(w/1880,Math.max(200,h-270)/1450)/scale,0,1050)}
 function focus(place){selected=place;view=false;go(...places[place],1,.142,1050)}
 function zoom(factor){view=false;go(cam.x,cam.y,Math.max(.16,Math.min(3,cam.z*factor)))}
 function ellipse(x,y,a,b,col){
  c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 function path(x,y,X,Y,col,width){
  c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function label(x,y,t,col='#fff'){
  c.font='600 14px system-ui';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#100e0a'
  c.textAlign='center';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)
 }
 function plus(x,y){
  ellipse(x,y,15,15,'#151616ee');c.strokeStyle='#ebb977';c.lineWidth=1.5;c.stroke()
  path(x-6,y,x+6,y,'#ffe2b7',1.8);path(x,y-6,x,y+6,'#ffe2b7',1.8)
 }
 function draw(s,now,reduced){
  if(!scene)return
  const t=reduced?0:now/1000
  if(move){
   const f=reduced?1:1-Math.max(0,1-(now-move.t)/620)**3
   for(const k in cam)cam[k]=f===1?move[k]:move.from[k]+f*(move[k]-move.from[k])
   if(f>=1)move=null
  }
  if(!scene.draw(s,cam,w,h,scale,cy,t,reduced,selected))return
  hits=[]
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
  const z=cam.z*scale
  const point=(x,y,d)=>scene.project(x,y,d,w,h)
  for(const p of s.poles){
   const [x,y]=places[p.place],def=sites[p.id]
   const xy=(u,v,height=13)=>point(x+u,height,y+v)
   hits.push([...xy(0,0),Math.max(35,210*z),p,'focus'])
   if(view||cam.z<.58){
    const [u,v]=xy(0,151)
    c.font='600 12px system-ui';const size=c.measureText(def[0]).width+14
    c.fillStyle='#151a1df5';c.beginPath();c.roundRect(u-size/2,v-13,size,26,4);c.fill()
    c.textAlign='center';c.fillStyle='#ffdc9d';c.fillText(def[0],u,v+4)
    hits.push([u,v,48,p,'focus']);continue
   }
   if(selected!==p.place)continue
   hits.push([...xy(-170,0,40),Math.max(35,68*z),p,'engine'])
   hits.push([...xy(168,-20,32),Math.max(35,65*z),p,'stocks'])
   for(const a of [-60,60])hits.push([...xy(a,0),Math.max(28,55*z),p,'gear'])
   ports.forEach(([u,v],i)=>{
    const [xx,yy]=xy(u,v)
    if(!p.parts[i])plus(xx,yy)
    hits.push([xx,yy,p.parts[i]?Math.max(24,56*z):23,p,'part:'+i])
   })
   const [gx,gy]=xy(-166,119,19)
   hits.push([gx,gy,Math.max(24,46*z),p,'pinions'])
   const info=power(s,p)
   if(p.off||info.load>1||p.resonance)label(...xy(0,170),p.off?'En pause':p.resonance?'Résonance ×2':'Surcharge',p.off?'white':p.resonance?'#a1f5ec':'#ffb879')
   if(!reduced&&!p.off){
    for(const [a,b,h0] of p.id==='forge'?[[-183,-17,116],[153,-52,109],[197,-52,109]]:[[-183,-17,116]]){
     const [u,v]=xy(a,b,h0)
     for(let j=0;j<7;j++){
      const f=((t*(p.boost?1.6:.62)+j/7)%1)
      const r=z*(6+f*22)
      const xx=u+z*(f*18+Math.sin(j*3+t)*6),yy=v-z*f*71
      let g=c.createRadialGradient(xx,yy,0,xx,yy,r)
      g.addColorStop(0,'rgba(205,190,171,'+(.34*(1-f))+')');g.addColorStop(1,'#b09a8600')
      ellipse(xx,yy,r,r,g)
     }
    }
   }
  }
  effects=effects.filter(v=>now-v.time<980)
  for(const {p,k,n,i,time} of effects){
   if(view||p.place!==selected||k==='resonance')continue
   const [px,py]=places[p.place],[x,y]=point(px+(i<0?0:ports[i][0]),26,py+(i<0?0:ports[i][1]/2))
   const f=(now-time)/980
   c.save();c.translate(x,y);c.globalAlpha=Math.min(1,(1-f)*3)
   if(!reduced&&f<.53){
    c.globalCompositeOperation='lighter'
    for(let j=0;j<20;j++){
     const a=2*Math.PI*j/20,d=(38+j%3*24)*f
     path(d*Math.cos(a),d*Math.sin(a),1.25*d*Math.cos(a),1.25*d*Math.sin(a),'#ffb248',1.4)
    }
    const r=28*(1-f*1.8),g=c.createRadialGradient(0,0,0,0,0,r)
    g.addColorStop(0,'#fffae4');g.addColorStop(.4,'#ff7218cc');g.addColorStop(1,'#ff760000');ellipse(0,0,r,r,g)
   }
   c.globalCompositeOperation='source-over'
   label(0,reduced?-32:-14-f*54,'+'+n+' '+labels[k].toLowerCase()+(n>1?'s':''),'#ffdb98')
   c.restore()
  }
 }
 function event(p,k,n,i){effects.push({p,k,n,i,time:performance.now()});if(effects.length>32)effects.shift()}
 function distance(){const [a,b]=pressed.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);pressed.set(e.pointerId,{x:e.clientX,y:e.clientY})
  start={x:e.clientX,y:e.clientY,c:{...cam},drag:false};move=null
  if(pressed.size>1){pinch=distance();start.drag=true}
 }
 canvas.onpointermove=e=>{
  if(!pressed.has(e.pointerId)||!start)return
  pressed.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const dx=e.clientX-start.x,dy=e.clientY-start.y
  if(pressed.size>1){cam.z=Math.max(.18,Math.min(3,start.c.z*distance()/Math.max(1,pinch)));view=false}
  else if(Math.hypot(dx,dy)>6){
   start.drag=true
   cam.x=Math.max(-810,Math.min(810,start.c.x-(dx*Math.cos(cam.angle)+dy*1.35*Math.sin(cam.angle))/(cam.z*scale)))
   cam.y=Math.max(-690,Math.min(690,start.c.y-(dy*1.35*Math.cos(cam.angle)-dx*Math.sin(cam.angle))/(cam.z*scale)))
  }
 }
 canvas.onpointerup=e=>{
  pressed.delete(e.pointerId)
  if(start&&!start.drag){
   const hit=hits.slice().reverse().find(([x,y,r])=>Math.hypot(x-e.clientX,(y-e.clientY)*1.12)<r)
   if(hit)onSelect(hit[3],view||hit[3].place!==selected?'focus':hit[4])
  }
  start=null
 }
 canvas.onpointercancel=()=>{pressed.clear();start=null}
 canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.83:1.2)}
 window.addEventListener('resize',resize);resize()
 return {draw,focus,zoom,overview,event,rotate}
}
