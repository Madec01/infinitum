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
