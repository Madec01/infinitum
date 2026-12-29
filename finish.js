import {ShaderMaterial,CanvasTexture,RepeatWrapping,Color} from './vendor/three.js'
// Linear-light material shading. A tileable, multiscale wear map keeps the
// brushed metal coherent as a component moves, including on the rotating parts.
function surface(){
 const size=512,c=document.createElement('canvas')
 c.width=c.height=size
 const p=c.getContext('2d')
 let seed=2178
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 p.fillStyle='#777';p.fillRect(0,0,size,size)
 for(let i=0;i<5;i++){
  const a=document.createElement('canvas')
  const s=a.width=a.height=8*2**i,q=a.getContext('2d')
  for(let j=0;j<s*s;j++){
   const k=rng()*255;q.fillStyle='rgb('+k+','+k+','+k+')';q.fillRect(j%s,Math.floor(j/s),1,1)
  }
  p.globalAlpha=.35;p.drawImage(a,0,0,size,size)
 }
 p.globalAlpha=.17
 for(let i=0;i<42000;i++){
  p.fillStyle=rng()>.5?'#000':'#fff'
  p.fillRect(rng()*size,rng()*size,1+rng()*10,.35)
 }
 for(let i=0;i<1300;i++){
  p.fillStyle=rng()>.45?'#1e120d':'#ebbf99'
  p.fillRect(rng()*size,rng()*size,.6,rng()*18)
 }
 const map=new CanvasTexture(c)
 map.wrapS=map.wrapT=RepeatWrapping
 return map
}
const wear=surface()
const vertexShader=`
varying vec3 lit;
varying vec2 coords;
varying vec3 local;
uniform vec3 pigment;
uniform vec3 emitted;
uniform float metal;
uniform float rough;
void main(){
 vec4 point=vec4(position,1.);
 vec3 n=normal;
 #ifdef USE_INSTANCING
 point=instanceMatrix*point;
 n=mat3(instanceMatrix)*n;
 #endif
 local=point.xyz;
 vec3 N=normalize(normalMatrix*n);
 vec3 base=pigment;
 #ifdef USE_COLOR
 base*=color.rgb;
 #endif
 vec3 eye=vec3(0.,0.,1.);
 vec3 R=reflect(-eye,N);
 vec3 sun=normalize(vec3(-.6,.6,.54));
 vec3 sky=normalize(vec3(.48,.75,-.38));
 vec3 amber=vec3(1.,.71,.42),cold=vec3(.48,.74,1.);
 float edge=pow(1.-clamp(N.z,0.,1.),4.);
 float key=max(0.,dot(N,sun)),rim=max(0.,dot(N,sky));
 vec3 diffuse=vec3(.12,.145,.165)+amber*key*1.16+cold*rim*.72;
 vec3 reflection=vec3(.12,.14,.16)+amber*.46*max(R.y,0.);
 reflection+=pow(max(dot(R,sun),0.),14.)*vec3(5.,4.7,4.2);
 reflection+=pow(max(dot(R,sky),0.),8.)*vec3(1.7,2.7,3.);
 reflection+=pow(max(dot(R,normalize(vec3(.88,-.4,.15))),0.),14.)*vec3(4.,1.45,.36);
 reflection+=pow(abs(R.x),22.)*vec3(1.7,1.3,1.);
 lit=base*diffuse*(1.-metal*.42)+mix(vec3(.055),base,metal)*reflection*(1.15-rough);
 lit+=edge*vec3(.25,.23,.19)*(.4+rim)+emitted;
 coords=(point.xz+point.y*vec2(.342,.84))*.014;
 gl_Position=projectionMatrix*modelViewMatrix*point;
}`
const fragmentShader=`
varying vec3 lit;
varying vec2 coords;
varying vec3 local;
uniform sampler2D wear;
uniform float baseplate;
void main(){
 vec3 grain=texture2D(wear,coords).rgb;
 vec3 f=lit*clamp(grain*1.75+.04,.29,1.54);
 if(baseplate>.5&&local.y<.3){
  vec2 p=abs(local.xz);
  float occlusion=smoothstep(42.,86.,length(vec2(p.x-60.,p.y)));
  occlusion*=smoothstep(27.,79.,length(vec2(p.x-173.,p.y)));
  occlusion*=smoothstep(18.,55.,length(p-vec2(165.,134.)));
  float edges=(1.-smoothstep(172.,218.,max(p.x,p.y)));
  f*=.15+.72*occlusion*edges;
  f+=vec3(.66,.16,.017)*pow(max(0.,1.-length(local.xz-vec2(165.,40.))/93.),3.);
  f+=vec3(.32,.13,.025)*pow(max(0.,1.-length(p-vec2(210.,164.))/62.),2.);
 }
 f=f/(f+vec3(.94));
 gl_FragColor=vec4(sqrt(f),1.);
}`
export function finish(assets){
 const made=new Map()
 for(const [name,asset] of Object.entries(assets))asset.scene.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  if(!made.has(m)){
   const tint=m.color.clone()
   if(m.name==='Bronze'||m.name==='Laiton poli')tint.multiplyScalar(1.26)
   if(name==='deck'&&m.name==='Mill scale')tint.multiplyScalar(.72)
   made.set(m,new ShaderMaterial({vertexShader,fragmentShader,vertexColors:m.vertexColors,
    uniforms:{pigment:{value:tint},emitted:{value:m.emissive.clone().multiplyScalar(m.emissiveIntensity)},metal:{value:m.metalness},rough:{value:m.roughness},wear:{value:wear},baseplate:{value:name==='deck'?1:0}}}))
  }
  o.material=made.get(m)
 })
}
