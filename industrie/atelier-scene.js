import {storage} from './districts.js'
import {paint} from './diagnostic.js'
import * as T from '../vendor/three.js'
import {finish} from '../finish.js'
import {xyz,pitch} from './inputs.js'
import {parts,slots} from './parts.js'
const tau=Math.PI*2
const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,12)
const flat=color=>new T.MeshBasicMaterial({color})
const red=flat(0xb73822)
const bronze=flat(0xbf7836),dark=flat(0x1e1e1a),silver=flat(0xa8aaa3),bright=flat(0xffc15e)
function group(parent,x=0,y=0,z=0){
 const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o
}
function mesh(g,m,x,y,z,w,h,d,geo=cube){
 const o=new T.Mesh(geo,m);o.scale.set(w,h,d);o.position.set(x,y,z);g.add(o);return o
}
function batch(g){
 for(const mat of [dark,bronze,silver,bright]){
  const list=g.children.filter(o=>o.material===mat&&o.geometry===cube)
  if(list.length<2)continue
  const inst=new T.InstancedMesh(cube,mat,list.length)
  list.forEach((v,i)=>{v.updateMatrix();inst.setMatrixAt(i,v.matrix);g.remove(v)})
  g.add(inst)
 }
}
function empty(g){
 g.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
 g.clear()
}
const glow=document.createElement('canvas');glow.width=glow.height=128
const gc=glow.getContext('2d'),grad=gc.createRadialGradient(64,64,0,64,64,64)
for(const [r,a] of [[0,1],[.28,.45],[1,0]])grad.addColorStop(r,'rgba(255,255,255,'+a+')')
gc.fillStyle=grad;gc.fillRect(0,0,128,128)
const map=new T.CanvasTexture(glow)
const shade=new T.MeshBasicMaterial({map,color:0x000000,transparent:true,opacity:.9,depthWrite:false})
const plane=new T.PlaneGeometry()
const heights={engine:49,turbine:40,press:45,pump:29,dynamo:38,lamp:43,battery:32,winch:30}
export async function makeScene(canvas,overlay,thumbnails){
 const test=document.createElement('canvas').getContext('webgl2')
 const driver=test?.getExtension('WEBGL_debug_renderer_info')
 const cpu=driver&&/SwiftShader|llvmpipe/.test(test.getParameter(driver.UNMASKED_RENDERER_WEBGL))
 test?.getExtension('WEBGL_lose_context')?.loseContext()
 const setting=localStorage.getItem('industrie-render')
 const eco=setting==='eco'||setting!=='detail'&&(cpu||navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4)
 if(eco)canvas.style.filter='none'
 const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:!eco,powerPreference:'high-performance'})
 const ctx=gl.getContext()
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,5000)
 const assets={},loader=new T.GLTFLoader()
 await Promise.all(['industrie','table','engine','reveil','shops','modules','pinions','airship'].map(async name=>{
  assets[name]=await loader.loadAsync('./models/'+name+(name==='airship'?'-low':eco?'-economy':name==='pinions'?'':'-mobile')+'.glb')
 }))
 finish(assets)
 scene.add(assets.table.scene)
 const air=assets.airship.scene;scene.add(air);air.scale.setScalar(.6)
 const rail=group(scene,0,5,183)
 mesh(rail,dark,0,0,0,376,5,18)
 for(const i of [-1,1])mesh(rail,bronze,0,3,i*9,376,2,2)
 for(let i=-180;i<=180;i+=8)mesh(rail,silver,i,3,0,1.3,1,14)
 for(let i=0;i<5;i++)mesh(rail,bronze,190,4+2*i,0,19,2,13)
 batch(rail)
 const goods=Array.from({length:18},()=>{
  const g=group(rail)
  mesh(g,bright,0,0,0,11,4,9);mesh(g,dark,0,2,0,7,1,5);return g
 })
 function model(parent,source,prefix,scale=1){
  const asset=assets[source],node=group(parent)
  node.scale.setScalar(scale)
  for(const child of asset.scene.children)if(child.name.startsWith(prefix))node.add(child.clone())
  const mixer=new T.AnimationMixer(node)
  const clips=asset.animations.filter(a=>a.name.startsWith(prefix))
  for(const clip of clips)mixer.clipAction(clip).play()
  return t=>{if(clips.length)mixer.setTime((t-Math.floor(t))*clips[0].duration)}
 }
 function piece(root,i,n,levels={}){
  const [x,z]=xyz(i),g=group(root,x,2,z),kind=n.type
  const sh=mesh(g,shade,1,0,3,77,77,1,plane);sh.rotation.x=-Math.PI/2
  const body=group(g)
  body.rotation.y=-n.dir*Math.PI/2
  const stage=levels[kind==='engine'?'motor':kind]||0
  for(let j=0;j<stage;j++){
   mesh(body,bronze,-14+j*7,8,19,5,14,4)
   mesh(body,bright,-14+j*7,16,19,4,2,4)
  }
  const teeth=parts[kind].teeth
  if(teeth){
   model(body,'modules','base')
   const gear=assets.pinions.scene.getObjectByName('P'+teeth).clone()
   gear.position.set(0,n.plane?26:10,0)
   body.add(gear)
      const upper=parts[kind].upper
   const second=upper?assets.pinions.scene.getObjectByName('P'+upper).clone():null
   if(second){second.position.set(0,26,0);body.add(second)}
   if(n.plane||upper)mesh(body,bright,0,17,0,4,26,4,cylinder)
   return v=>{gear.rotation.y=-tau*v.turn;if(second)second.rotation.y=gear.rotation.y}
  }
  if(['gearbox','governor'].includes(kind)){
   model(body,'modules','base')
   mesh(body,dark,0,11,0,39,16,30)
   for(const a of [-1,1]){
    mesh(body,bronze,a*19,11,0,5,21,32)
    mesh(body,silver,a*23,10,0,8,7,9)
   }
   const rotors=[-1,1].map(a=>{
    const gear=assets.pinions.scene.getObjectByName('P20').clone()
    gear.position.set(a*9,19,0);gear.scale.setScalar(.5);body.add(gear)
    return gear
   })
   const lever=mesh(body,kind==='governor'?bright:red,0,18,14,4,22,4)
   return v=>{rotors[0].rotation.y=v.turn*tau;rotors[1].rotation.y=.157-v.turn*tau;lever.rotation.z=(v.ratio||1)-1}
  }
  const specs={drill:['industrie','drill',.47],furnace:['industrie','Smelter',.42],assembly:['industrie','lab',.5],engine:['engine','',.43],turbine:['shops','grove',.5],dynamo:['shops','cable',.5],
   pump:['shops','hydro',.5],press:['reveil','Press',.52],lamp:['reveil','Lamp',.54]}
  const animate=model(body,...(specs[kind]||['modules',kind]))
  const doors=kind==='furnace'?model(body,'industrie','Door',.42):null
  const knob=kind==='engine'?group(body,0,49,0):null
  if(knob){
   mesh(knob,bronze,0,-9,0,2,17,2,cylinder)
   mesh(knob,bronze,0,0,0,3,4,3,cylinder)
   for(let j=0;j<12;j++){
    const a=j*tau/12
    mesh(knob,red,9*Math.cos(a),0,9*Math.sin(a),2.3,2,5).rotation.y=-a
    if(j%4===0)mesh(knob,j?red:bright,5*Math.cos(a),0,5*Math.sin(a),10,2,1.8).rotation.y=-a
   }
  }
  if(kind==='reverse'||kind==='clutch'){
   for(const sign of [-1,1]){
    mesh(body,bronze,sign*19,7,0,13,9,10)
    mesh(body,silver,sign*23,7,0,3,11,12)
   }
  }
  const latch=['relay','clutch'].includes(kind)?mesh(body,bright,0,27,0,15,3,4):null
  return v=>{
   animate(['press','drill','assembly'].includes(kind)?v.stroke:v.turn);doors?.(v.stroke)
   if(knob)knob.rotation.y=-(v.valveAngle??v.speed)*.065
   if(latch)latch.rotation.y=v.on?0:Math.PI*.5
  }
 }
 function transmission(root,e){
  const [x,z]=xyz(e.a),[a,b]=xyz(e.b),len=Math.hypot(a-x,b-z)
  const g=group(root,x,7,z)
  g.rotation.y=-Math.atan2(b-z,a-x)
  if(e.type==='shaft'){
   const rod=group(g,len/2,0,0)
   mesh(rod,bronze,0,0,0,len,6,6)
   mesh(rod,silver,0,3,0,len,1,2)
   for(const pos of [-len/4,len/4])mesh(rod,dark,pos,0,0,4,9,9)
   return turn=>rod.rotation.x=turn*tau
  }
  const chain=e.type==='chain',track=group(g)
  for(const d of [-1,1])mesh(g,chain?bronze:dark,len/2,0,d*7,len,3,3)
  for(const dx of [0,len])mesh(g,bronze,dx,0,0,9,4,9,cylinder)
  for(let i=0;i<len-8;i+=chain?6:14)for(const d of [-1,1])mesh(track,chain?silver:bronze,i+4,0,d*7,3,4,4)
  batch(track)
  return turn=>track.position.x=turn*42%(chain?6:14)
 }
 // Render the catalogue from the actual mesh library once, reusing the GPU context.
 const catalogue=new T.Scene(),thumbs={}
 gl.setSize(100,100,false)
 camera.position.set(33,115,128);camera.lookAt(0,16,0)
 for(const [type,def] of Object.entries(parts)){
  const r=def.teeth?Math.max(def.teeth,def.upper||0)*.9+4:type==='engine'?40:31
  camera.left=-r;camera.right=r;camera.top=r;camera.bottom=-r
  camera.updateProjectionMatrix()
  piece(catalogue,17,{type,dir:0})
  catalogue.position.z=27
  gl.render(catalogue,camera)
  thumbs[type]=canvas.toDataURL()
  empty(catalogue)
 }
 thumbnails(thumbs)
 const fixed=group(scene),ghost=group(scene),c=overlay.getContext('2d')
 let lastShape='',ghostKey='',fence,size='',units=[],shafts=[],dpr
 function draw(s,graph,ui,cameraView,project,t){
  const {w,h,cx,cy,u,angle}=cameraView
  const {selected,preview,mode,free}=ui
  if(fence){
   if(ctx.clientWaitSync(fence,0,0)===ctx.TIMEOUT_EXPIRED)return false
   ctx.deleteSync(fence);fence=null
  }
  const shape=JSON.stringify(s.levels)+graph.ids.map(i=>i+s.nodes[i].type+':'+s.nodes[i].dir+':'+(s.nodes[i].plane||0)).join('/')+graph.edges.map(e=>e.a+e.type+e.b).join()
  if(lastShape!==shape){
   lastShape=shape;empty(fixed)
   units=graph.ids.map(i=>[i,piece(fixed,i,s.nodes[i],s.levels)])
   shafts=graph.edges.filter(e=>!['wire','mesh'].includes(e.type)).map(e=>[e.a,transmission(fixed,e)])
  }
  const key=preview?.pieces?JSON.stringify(preview.pieces):preview?.piece?preview.id+preview.piece.type+preview.piece.dir+preview.piece.plane:''
  if(key!==ghostKey){
   ghostKey=key;empty(ghost)
   if(preview?.pieces)for(const [id,n] of preview.pieces)piece(ghost,id,n)
   else if(key)piece(ghost,preview.id,preview.piece)
  }
  for(const [i,set] of units)set(ui.valve?.id===i?{...s.nodes[i],valveAngle:ui.valve.speed}:s.nodes[i])
  for(const [i,set] of shafts)set(s.nodes[i].turn)
  goods.forEach((g,j)=>{
   const p=s.parcels[j];g.visible=!!p
   if(p){g.children[0].material=[dark,silver,bright,bronze][p.out];const [x]=xyz(p.from);g.position.set(x+(188-x)*p.progress,7,0)}
  })
  air.visible=s.earned[2]&&s.tier>0||s.tier===2
  air.position.set(168*Math.sin(t*.12),65,-244)
  if(size!==w+'-'+h){
   size=w+'-'+h;dpr=Math.min(devicePixelRatio,2,1800/Math.max(w,h))
   overlay.width=w*dpr;overlay.height=h*dpr
   gl.setPixelRatio(eco?Math.min(1,dpr):Math.min(1.65,dpr))
   gl.setSize(w,h,false)
  }
  camera.left=-cx/u;camera.right=(w-cx)/u;camera.top=cy/u;camera.bottom=-(h-cy)/u
  camera.position.set(875*Math.sin(angle),1320,875*Math.cos(angle));camera.lookAt(0,0,0)
  camera.updateProjectionMatrix()
  gl.render(scene,camera)
  if(cpu){fence=ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE,0);ctx.flush()}
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
  function ring([x,y],r,col,fill=false,line=1.5){
   c.beginPath();c.arc(x,y,r,0,tau);c.lineWidth=line
   if(fill){c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.stroke()}
  }
  function shine(p,r,color,alpha){
   c.save();c.globalAlpha=alpha;c.globalCompositeOperation='lighter'
   c.drawImage(glow,p[0]-r,p[1]-r,r*2,r*2);c.restore()
   ring(p,r*.21,color,true)
  }
  function cable(a,b,active,flow=0){
   const [x,y]=project(a,12),[xx,yy]=project(b,12)
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+xx)/2,(y+yy)/2+18*u,xx,yy)
   c.lineWidth=5*u+1;c.strokeStyle='#10181a';c.stroke()
   c.lineWidth=2*u+1;c.strokeStyle=active?'#51e8ec':'#367f8e';c.stroke()
   if(active){
    c.setLineDash([6,14]);c.lineDashOffset=-t*35*Math.sign(flow)
    c.strokeStyle='white';c.lineWidth=1.7;c.stroke();c.setLineDash([])
   }
   for(const pt of [[x,y],[xx,yy]]){
    ring(pt,5*u,'#141a1e',true);ring(pt,4*u,'#eeae60');ring(pt,2*u,'#88ffff',true)
   }
  }
  for(const e of graph.edges)if(e.type==='wire')cable(e.a,e.b,Math.abs(e.flow)>.01,e.flow)
  if(!free&&(mode==='place'||mode==='move'||mode==='stamp'))for(const i of slots)if(!s.nodes[i]&&i!==preview?.id){
   const tone=ui.fits?.[i]
   ring(project(i,3),Math.max(9,11*u),tone===2?'#87ffbf':tone===0?'#ac493e':'#fac982bb',false,tone===2?3:1.5)
   if(tone===0)continue
   const [x,y]=project(i,3)
   c.fillStyle='#ffdc96';c.fillRect(x-4,y-1,8,2);c.fillRect(x-1,y-4,2,8)
  }
  if(preview?.mates)for(const id of preview.mates)ring(project(id,12),Math.max(15,26*u),'#7cffc0',false,2)
  if(preview?.link){
   const {a,b,type}=preview.link
   if(type==='wire')cable(a,b,false)
   else{
    c.beginPath();c.moveTo(...project(a,10));c.lineTo(...project(b,10))
    c.lineWidth=6;c.strokeStyle=preview.error?'#fc5c49':'#83f5c2';c.stroke()
   }
  }
  for(const p of s.parcels){
   if(p.progress>.21)continue
   const [x,y]=project(p.from,25)
   const f=p.progress/.21
   c.fillStyle='#ffca76';c.globalAlpha=1-f
   c.fillRect(x-5,y+15*f,10,5);c.globalAlpha=1
  }
  for(const i of graph.ids){
   const n=s.nodes[i],kind=n.type,def=parts[kind],p=project(i,heights[kind]||16)
   if(kind==='lamp'&&n.watts)shine(project(i,28),50*u,'#ffdb75',.64+.07*Math.sin(t*7))
   if(kind==='engine'&&n.on){
    for(let j=0;j<6;j++){
     const f=(t*.57+j/6)%1,r=(6+13*f)*u
     c.globalAlpha=.22*Math.sin(Math.PI*f)
     c.drawImage(glow,p[0]+u*(11*f-9)-r,p[1]-f*u*44-r,2*r,2*r)
    }
    c.globalAlpha=1
   }
   if(kind==='furnace'&&n.rate)shine(project(i,39),26*u,'#ffa44c',.4+.12*Math.sin(t*7))
   if(kind==='press'&&n.rate&&!n.blocked&&Math.abs(n.rpm)>1&&n.stroke<.18)for(let k=0;k<6;k++){
    const [x,y]=project(i,14),f=n.stroke*5.5
    ring([x+Math.cos(k*5)*f*27*u,y+Math.sin(k*5)*f*20*u],1.7*(1-f),'#ffb74b',true)
   }
   if(kind==='pump'&&Math.abs(n.rpm)>=35.95&&ui.report.lamps)shine(p,14*u,'#72eefc',.4)
   if(kind==='battery'){
    const [x,y]=project(i,37)
    c.fillStyle='#101b1d';c.fillRect(x-14,y-3,28,6)
    c.fillStyle='#77e8c1';c.fillRect(x-13,y-2,26*n.charge/(storage(s)),4)
   }
   if(free)continue
   const trouble=n.blocked||n.over||def.watts&&n.on&&!n.watts
   if(i===selected||mode==='link'&&(ui.type==='wire'?def.electric:!def.only))
    ring(project(i,6),Math.max(16,(def.teeth?def.teeth*.9+4:25)*u),i===selected?'#ffcd72':'#78e6e9',false,2)
   if(trouble||def.source||['relay','clutch'].includes(kind)){
    const pos=project(i,6);pos[0]+=16*u;pos[1]+=12*u
    ring(pos,7,'#121718',true);ring(pos,4.3,trouble?(n.over&&!n.blocked?'#ffa135':'#ff7352'):n.on?'#9dfbb5':'#e9b873',true)
   }
   if(n.rpm&&def.teeth){
    const a=n.turn*tau+angle
    ring([project(i,19)[0]+Math.cos(a)*u*(def.teeth*.9-5),project(i,19)[1]+Math.sin(a)*u*(def.teeth*.9-5)*Math.sin(pitch)],2.3,'#ffe4a0',true)
   }
  }
  if(!free&&!mode)paint(c,s,graph,ui,project,t,u)
  if(!free&&ui.lesson?.target!=null){
   const {target,from}=ui.lesson,point=project(target,6)
   if(from!=null){
    const start=project(from,6)
    ring(start,21*u,"#87fff1",false,2)
    c.save();c.strokeStyle="#ffdc90";c.lineWidth=3;c.setLineDash([6,4]);c.beginPath();c.moveTo(...start);c.lineTo(...point);c.stroke();c.restore()
   }
   ring(point,Math.max(14,24*u)+1.5*Math.sin(t*4),"#ffda80",false,3)
  }
  if(!free&&ui.first&&selected==null&&!mode&&s.nodes[15]?.type==='engine'){
   // Compact leaders make the first machine identifiable on a narrow phone.
   for(const [id,title,dx,dy] of [[15,'Moteur',-10,52],[16,'Foreuse',18,-48]]){
    if(!s.nodes[id])continue
    const [x,y]=project(id,9)
    const tx=x+dx,ty=y+dy
    c.font='600 12px system-ui';c.textAlign='center'
    const w=c.measureText(title).width+16
    c.strokeStyle='#ffcb7c';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke()
    c.fillStyle='#0c1519f2';c.beginPath();c.roundRect(tx-w/2,ty-12,w,24,5);c.fill();c.stroke()
    c.fillStyle='#ffde9e';c.fillText(title,tx,ty+4)
   }
  }
  if(!free&&ui.valve){
   const [x,y]=project(ui.valve.id,56)
   c.fillStyle='#061419ed';c.fillRect(x-50,y-35,100,24)
   c.fillStyle='#ffde9e';c.font='bold 14px system-ui';c.textAlign='center'
   c.fillText(ui.valve.speed+' tr/min',x,y-18)
  }
  if(!free&&preview)ring(project(preview.id,9),Math.max(16,26*u),preview.error?'#ff675c':'#76ffce',false,3)
  return true
 }
 return draw
}
