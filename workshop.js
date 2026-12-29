import {stats,installed,lines} from './story.js'
import {finish} from './finish.js'
import * as T from './vendor/three.js'
import {power,sites,unit,transmission} from './factory.js'
export const places=[[0,0],[610,0],[-610,0],[-305,-540],[305,-540],[305,540],[-305,540]]
export const ports=[[60,-120],[60,120],[-60,-120],[-60,120]]
const tau=Math.PI*2
const full={},low={}
let assets=full
function texture(size,paint){
 const cvs=document.createElement('canvas');cvs.width=cvs.height=size
 paint(cvs.getContext('2d'),size)
 const tex=new T.CanvasTexture(cvs);tex.colorSpace=T.SRGBColorSpace
 return tex
}
const boxGeo=new T.BoxGeometry()
function box(group,m,x,y,z,w,h,d){
 const o=new T.Mesh(boxGeo,m);o.scale.set(w,h,d);o.position.set(x,y,z);group.add(o);return o
}
const metal=color=>new T.MeshBasicMaterial({color})
const black=metal(0x1e2529),brass=metal(0xb87537),pipe=metal(0x523626),rubber=metal(0x151619),lamp=new T.MeshBasicMaterial({color:0xffbd63})
function group(parent,x=0,y=0,z=0){
 const node=new T.Group();node.position.set(x,y,z);parent.add(node);return node
}
function batch(root){
 const classes=new Map()
 for(const child of root.children){
  if(child.geometry!==boxGeo)continue
  if(!classes.has(child.material))classes.set(child.material,[])
  classes.get(child.material).push(child)
 }
 for(const [material,objects] of classes){
  const mesh=new T.InstancedMesh(boxGeo,material,objects.length)
  objects.forEach((obj,i)=>{obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);root.remove(obj)})
  root.add(mesh)
 }
}
const gradientTexture=texture(128,(ctx,n)=>{
 let g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#ffffffff');g.addColorStop(.35,'#ffffff77');g.addColorStop(1,'#ffffff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,n,n)
})
function flare(parent,x,y,z,r,color,opacity=.55){
 let light=new T.Sprite(new T.SpriteMaterial({map:gradientTexture,blending:T.AdditiveBlending,opacity,color,transparent:true,depthWrite:false}))
 light.position.set(x,y,z);light.scale.setScalar(r);parent.add(light);return light
}
const shadowGeo=new T.PlaneGeometry(1,1)
const shadowMat=new T.MeshBasicMaterial({map:gradientTexture,color:0x000000,transparent:true,opacity:.94,depthWrite:false})
function shadow(root,x,z,w,d){
 let o=new T.Mesh(shadowGeo,shadowMat);o.rotation.x=-Math.PI/2;o.position.set(x,2,z);o.scale.set(w,d,1);root.add(o)
}
function animated(asset,parent,x=0,y=0,z=0){
 const node=asset.scene.clone();parent.add(node);node.position.set(x,y,z)
 const mixer=new T.AnimationMixer(node)
 for(const clip of asset.animations)mixer.clipAction(clip).play()
 return {node,set:phase=>mixer.setTime((((phase%1)+1)%1)*(asset.animations[0]?.duration||2))}
}
const items={iron:'Ore',furnace:'Crucible',coil:'Cable',copper:'Cable',crystal:'Gems',wood:'Ore',garden:'Gems',plate:'Sheet',robot:'Automaton',module:'Billet',core:'Crucible',turbine:'Fan',spin:'Gems',storage:'Cable',drill:'Ore',fan:'Fan',dynamo:'Cable',press:'Stamp',wire:'Cable',energy:'Gems',ingot:'Billet',bot:'Automaton',star:'Crucible',seed:'Gems'}
function cargo(node,type,x,y,z,size=1){
 const obj=assets.foundry.scene.getObjectByName(items[type]).clone()
 node.add(obj);obj.scale.setScalar(size);obj.position.set(x,y,z);return obj
}
function wheel(parent,x,z,type,slots,receiver,cheap=false){
 const pivot=group(parent,x,0,z),offset=receiver?Math.PI/24:0
 pivot.rotation.y=offset
 const anim=animated(assets.gear,pivot)
 const rotor=anim.node.getObjectByName('Rotor')
 const pieces=[]
 for(let j=0;j<slots;j++){
  const a=j*tau/slots+offset
  const obj=cargo(rotor,type,38*Math.cos(a),15,38*Math.sin(a),.84)
  pieces.push(obj)
  if(type==='furnace'||type==='core')flare(obj,0,12,0,54,0xff5609,.77)
 }
 shadow(parent,x+3,z+6,172,172)
 return {set(phase){anim.set(phase);if(type==='press')for(const obj of pieces)obj.position.y=15+5*Math.abs(Math.sin(tau*phase+Math.PI/2))},pivot}
}
function belt(g,x,y,z,length){
 box(g,rubber,x,y,z,length,6,23)
 for(const d of [-1,1]){
  box(g,brass,x,y+2,z+d*13,length,4,2)
  box(g,black,x,y-4,z+d*12,length,7,4)
 }
 for(let j=4;j<length;j+=8)box(g,black,x-length/2+j,y+3,z,3,2,22)
}
function bridge(scene,p){
 const [x,z]=places[p.place],angle=Math.atan2(z,x),length=Math.hypot(x,z)
 const node=group(scene);node.rotation.y=-angle
 belt(node,length/2,-2,0,length-270)
 for(let j=170;j<length-165;j+=30){
  for(const d of [-1,1]){
   box(node,black,j,-15,16*d,5,35,5)
   box(node,pipe,j,-12,16*d,4,37,4).rotation.z=.78
   box(node,lamp,j+1,3,16*d,3,3,3)
  }
 }
 batch(node)
 const parcel=cargo(node,sites[p.id][3],0,4,0,1.35)
 return s=>{parcel.visible=p.transit>0;parcel.position.x=length-145-((s.tick%30+s.remainder/100)/30)*(length-290)}
}
function gearbox(root,p){
 const {input,output}=transmission(p.ratio)
 const base=group(root,-166,0,119)
 box(base,black,0,5,0,83,10,135)
 for(const x of [-40,40])box(base,brass,x,10,0,2,2,132)
 for(const z of [-27,27])box(base,pipe,0,11,z,10,6,10)
 // The output shaft and its return belt run beneath the work deck.
 box(base,rubber,0,9,-77,14,4,43)
 batch(base)
 const gear=(n,z)=>{
  const name='P'+n
  const mesh=assets.pinions.scene.getObjectByName(name).clone()
  mesh.position.set(0,0,0)
  const clip=assets.pinions.animations.find(a=>a.name===name+'Action')
  const fixture=group(base,0,14,z)
  return animated({scene:mesh,animations:[clip]},fixture)
 }
 const driver=gear(input,-27),driven=gear(output,27)
 return phase=>{
  const shaft=-(phase+(p.turns||0))/p.ratio
  driver.set(.25+shaft)
  driven.set(.75+.5/output+phase)
  return shaft
 }
}
function station(scene,p,s){
 const [x,z]=places[p.place],root=group(scene,x,0,z)
 root.add(assets.deck.scene.clone())
 const gears=gearbox(root,p)
 const motor=animated(assets.engine,root,-170,1,0)
 const furnace=animated(p.id==='forge'?assets.foundry:assets.shops,root,175,0,-28)
 for(const child of furnace.node.children)child.visible=p.id==='forge'?['Smelter','DoorL','DoorR'].includes(child.name):child.name.startsWith(p.id)
 const def=sites[p.id],wheels=[wheel(root,-60,0,def[1],p.slots,false),wheel(root,60,0,def[2],p.slots,true)]
 for(const [i,v] of p.parts.entries())if(v)wheels.push(wheel(root,...ports[i],v.type,p.slots,i>=2))
 shadow(root,-170,0,165,185);shadow(root,173,-9,162,210)
 const machinery=group(root)
 belt(machinery,143,5,64,110)
 for(const dz of [-9,9])box(machinery,rubber,-120,9,dz,55,5,5)
 for(let j=0;j<p.motor-1;j++){
  box(machinery,brass,-213,14,-53+10*j,8,28,6)
  box(machinery,lamp,-213,29,-53+10*j,6,2,4)
 }
 const fire=flare(root,175,90,-28,122,0xff5b00,.52),door=flare(root,175,27,17,88,0xff7310,.6)
 if(p.id!=='forge'){
  fire.material.color.set(p.id==='cable'?0xff8a30:0x5ac1be);fire.scale.setScalar(72)
  door.visible=false
 }
 const stack=flare(root,-183,118,-17,39,0xf0cdac,.12)
 for(const x of [-206,206])for(const z of [-163,163])flare(root,x,25,z,49,0xffbb60,.25)
 const product=cargo(root,def[3],170,10,64)
 const linked=p.place?bridge(scene,p):null
 if(!p.place&&s.projects>=2){
  for(let j=0;j<4;j++){
   box(machinery,black,-171,20+j*16,-134,28-j*4,11,28-j*4)
   box(machinery,brass,-171,27+j*16,-134,30-j*4,3,30-j*4)
  }
  box(machinery,lamp,-171,95,-134,3,48,3)
  flare(root,-171,118,-134,47,0x68f9ff)
 }
 const air=!p.place&&s.projects>=2&&assets.airship?animated(assets.airship,root,106,82,-157):null
 if(air)air.node.scale.setScalar(s.projects>=3?.78:.3+s.stage*.1)
 if(p.id==='cosmos'){
  const rotor=wheels[0].pivot.getObjectByName('Rotor')
  const mini=group(rotor,38,25,0);mini.scale.setScalar(.095)
  const inner=animated(assets.gear,mini,-60,0,0),outer=animated(assets.gear,mini,60,0,0)
  wheels[0].nested=()=>{inner.set(s.poles[0].phase/unit);outer.set(-s.poles[0].phase/unit)}
 }
 batch(machinery)
 return {root,update(t,reduced){
  let a=p.phase/unit+(reduced?0:s.remainder/100*power(s,p).rpm/600)
  motor.set(gears(a));furnace.set(a*p.slots)
  wheels[0].set(a);wheels[1].set(.5-a);wheels[0].nested?.()
  let j=2
  for(const [i,v] of p.parts.entries())if(v)wheels[j++].set(v.on?(i<2?a-.5:-a):0)
  if(air){air.set(t);air.node.position.y=78+(s.projects>=3?24+Math.sin(t)*6:0)}
  linked?.(s)
  fire.material.opacity=.55+Math.sin(t*21)*.07;door.material.opacity=.5+.3*Math.sin(a*tau)
  stack.material.opacity=p.off?0:.14
  product.position.x=184-86*((s.tick-p.last+s.remainder/100)/12);product.visible=s.tick-p.last<12&&p.total>0
 }}
}
export async function createScene(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1
 const context=renderer.getContext()
 const ext=context.getExtension('WEBGL_debug_renderer_info')
 const cpu=ext&&/SwiftShader|llvmpipe/.test(context.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 let fence
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,5000)

 const loader=new T.GLTFLoader()
 await Promise.all(['deck','engine','gear','foundry','airship','shops'].map(async name=>{
  ;[full[name],low[name]]=await Promise.all(['','-low'].map(ext=>loader.loadAsync('./models/'+name+ext+'.glb')))
 }))
 full.pinions=await loader.loadAsync('./models/pinions.glb')
 finish(full);finish(low)
 low.pinions=full.pinions

 let state,parts=[],layout='',lastSize=''
 const row=new T.Group();scene.add(row)
 const project=(x,y,z,w,h)=>{
  const vec=new T.Vector3(x,y,z).project(camera)
  return [(1+vec.x)*w/2,(1-vec.y)*h/2]
 }
 function draw(s,cam,w,h,scale,cy,t,reduced,selected){
  if(fence){
   const status=context.clientWaitSync(fence,0,0)
   if(status===context.TIMEOUT_EXPIRED)return false
   context.deleteSync(fence)
   fence=null
  }
  const quality=Math.min(reduced?1:2,devicePixelRatio,1600/Math.max(w,h))
  const size=[w,h,quality].join()
  if(size!==lastSize){renderer.setPixelRatio(quality);renderer.setSize(w,h,false);lastSize=size}
  const detail=reduced||cam.z<.58?-1:selected
  const hash=detail+':'+s.poles.map(p=>[p.motor,p.ratio,p.slots,...p.parts.map(v=>v?.type)].join()).join('/')+s.projects+':'+s.stage
  if(state!==s||layout!==hash){
   row.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isSprite)o.material.dispose()})
   row.clear();parts=s.poles.map(p=>{assets=p.place===detail?full:low;return station(row,p,s)});layout=hash;state=s
  }
  const u=scale*cam.z
  camera.left=-w/2/u;camera.right=w/2/u;camera.top=cy/u;camera.bottom=-(h-cy)/u
  camera.position.set(cam.x+875*Math.sin(cam.angle),cam.height,cam.y+875*Math.cos(cam.angle));camera.lookAt(cam.x,0,cam.y)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  for(const part of parts){
   const {x,z}=part.root.position
   const [px,py]=project(x,0,z,w,h)
   part.root.visible=px>-315*u&&px<w+315*u&&py>-260*u&&py<h+320*u
   part.update(t,reduced)
  }

  renderer.render(scene,camera)
  if(cpu){fence=context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE,0);context.flush()}
  return true
 }
 return {draw,project}
}

// A single, continuously driven bench for the story campaign.
export async function storyScene(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const cpu=ext&&/SwiftShader|llvmpipe/.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 let fence
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,5000)
 const loader=new T.GLTFLoader()
 await Promise.all(['deck','engine','gear','shops','foundry','reveil','pinions'].map(async n=>{
  full[n]=await loader.loadAsync('./models/'+n+(n==='foundry'?'-low':'')+'.glb')
 }))
 finish(full)
 const root=group(scene)
 root.add(full.deck.scene)
 const motor=animated(full.engine,root,-170,1,0)
 const mount=(kind,x,z,source=full.reveil)=>{
  const base=group(root,x,0,z)
  const a=animated(source,base,0,1,0)
  for(const child of a.node.children)child.visible=child.name.startsWith(kind)
  shadow(base,0,0,115,115)
  return {node:base,set:a.set}
 }
 const lever=mount('Switch',0,145)
 const lantern=mount('Lamp',0,-139)
 const light=flare(root,0,54,-139,145,0xffac41)
 const core=flare(root,0,51,-139,56,0xffe491)
 const dyn=mount('cable',170,0,full.shops)
 const charge=flare(root,170,80,0,80,0x52eeff)
 const battery=group(root,115,3,-76)
 box(battery,black,0,9,0,45,19,33)
 for(const x of [-18,18])box(battery,brass,x,10,0,3,22,34)
 const red=metal(0xbd381d),blue=metal(0x2989ad)
 const leads=[
  [[160,-32],[160,-64],[128,-64],[128,-76]],
  [[176,-32],[176,-54],[101,-54],[101,-76]],
  [[128,-76],[128,-92],[109,-92],[109,-130]],
  [[109,-130],[109,-168],[9,-168],[9,-145]],
  [[101,-76],[101,-161],[16,-161],[16,-143]],
  [[128,-76],[128,-101],[195,-101],[195,-170]],
  [[101,-76],[101,-45],[201,-45],[201,-170]]
 ].map((points,i)=>{
  const g=group(root),mat=[1,4,6].includes(i)?blue:red
  const y=24+i*.75
  points.forEach(([x,z],j)=>{
   if(!j||j===points.length-1)box(g,brass,x,y-5,z,6,13,6)
   if(!j)return
   const [a,b]=points[j-1]
   box(g,mat,(a+x)/2,y,(b+z)/2,Math.abs(a-x)+2.5,2.5,Math.abs(b-z)+2.5)
  })
  batch(g)
  return g
 })
 const extra=[mount('Press',60,125),mount('hydro',-60,-118,full.shops),mount('Clock',-60,125),mount('cosmos',60,-118,full.shops)]
 const fittings=group(root)
 for(const x of [-120,120])for(const z of [-8,8])box(fittings,brass,x,7,z,73,6,5)
 for(const x of [-60,60])for(const z of [-1,1]){
  box(fittings,black,x,3,z*98,14,4,98)
  box(fittings,pipe,x,5,z*98,6,3,98)
  box(fittings,brass,x,6,z*122,24,4,24)
 }
 batch(fittings)
 const wheels=[wheel(root,-60,0,'',0,false),wheel(root,60,0,'',0,true)]
 const sector=wheels.map(({pivot},i)=>{
  const g=group(pivot),m=metal(i?0x71eeff:0xffbe44)
  for(let k=-2;k<=2;k++){
   const a=k*.085
   box(g,m,48*Math.cos(a),15,48*Math.sin(a),12,2,4.2).rotation.y=-a
  }
  flare(g,50,16,0,48,i?0x4cdfff:0xff9911,.6)
  return g
 })
 const vapour=Array.from({length:10},()=>flare(root,0,0,0,30,0xcccccc))
 const bots=Array.from({length:6},(_,i)=>cargo(root,'robot',0,0,0,1.35))
 const socket=group(root)
 let last=-1,gears,leverPosition=0,previousSize=''
 return (s,ratio,t,w,h,zoom,angle,cy,scale,cx)=>{
  if(fence){
   if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return
   gl.deleteSync(fence);fence=null
  }
  const size=w+'-'+h
  if(previousSize!==size){
   renderer.setPixelRatio(Math.min(2,devicePixelRatio,1900/w))
   renderer.setSize(w,h,false);previousSize=size
  }
  const u=scale*zoom
  camera.left=-cx/u;camera.right=(w-cx)/u;camera.top=cy/u;camera.bottom=-(h-cy)/u
  camera.position.set(875*Math.sin(angle),620,875*Math.cos(angle));camera.lookAt(0,0,0)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  if(last!==ratio){
   socket.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
   socket.clear();gears=gearbox(socket,{ratio});last=ratio
  }
  const p=stats(s),built=installed(s)
  socket.visible=s.step>=3
  dyn.node.visible= battery.visible=built[0]
  lantern.node.visible=s.step>=8
  leads.forEach((g,i)=>g.visible=s.wires.includes(lines[i]))
  motor.set(socket.visible?gears(s.turn):-s.turn)
  leverPosition=s.step?leverPosition+(.998-leverPosition)*.18:0
  lever.set(leverPosition)
  const a=socket.visible?s.turn:0
  wheels[0].set(a);wheels[1].set(.5-a)
  sector[0].visible=sector[1].visible=s.step>=19
  sector[0].rotation.y=-tau*a
  sector[1].rotation.y=Math.PI-Math.PI/24+tau*(a+s.offset/6)
  dyn.set(s.spin[0])
  extra.forEach((v,i)=>{v.node.visible=built[i+1];v.set(s.spin[i+1])})
  light.material.opacity=p.lit?.85+Math.sin(t*7)*.04:0
  core.material.opacity=p.lit?1:0
  charge.material.opacity=p.watts>0?.55+.2*Math.sin(a*tau*2):0
  vapour.forEach((o,i)=>{
   const f=(t*.47+i/10)%1
   o.position.set(-183+f*23+6*Math.sin(f*12+i),105+f*92,-17)
   o.scale.setScalar(22+55*f)
   o.material.opacity=s.step?.14*Math.sin(Math.PI*f):0
  })
  bots.forEach((bot,i)=>{
   bot.visible=s.step>=20
   bot.position.set((i<3?-1:1)*(83+(i%3)*31),5+Math.abs(Math.sin(t*5+i))*2,174)
   bot.rotation.y=.35*Math.sin(t+i)
  })
  renderer.render(scene,camera)
  if(cpu){fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}
  return (x,y,z)=>{
   const p=new T.Vector3(x,y,z).project(camera)
   return [(1+p.x)*w/2,(1-p.y)*h/2]
  }
 }
}
