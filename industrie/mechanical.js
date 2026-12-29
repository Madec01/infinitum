import {parts,teethAt,capacity,links,distance,label,x,y,supply} from './parts.js'

const mechanical=e=>e.type!=='wire'
const joins=(a,b)=>a.a===b.a||a.a===b.b||a.b===b.a||a.b===b.b
function segment(a,b,i){
 const dx=x(b)-x(a),dy=y(b)-y(a)
 const u=((x(i)-x(a))*dx+(y(i)-y(a))*dy)/(dx*dx+dy*dy)
 return u>0&&u<1?Math.hypot(x(a)+u*dx-x(i),y(a)+u*dy-y(i)):Infinity
}
function side(a,b,c){return (x(b)-x(a))*(y(c)-y(a))-(y(b)-y(a))*(x(c)-x(a))}
function crosses({a,b},{a:c,b:d}){
 return side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0
}
// Validate the entire physical layout, even with open clutches. Only electrical
// networks can contain redundant paths. Meshing pairs need no explicit link.
export function topology(s){
 const ids=Object.keys(s.nodes).map(Number),nodes=s.nodes
 const def=i=>parts[nodes[i].type]
 const edges=[...s.edges],group={},count={}
 function check(type){
  count[type]=(count[type]||0)+1
  if(count[type]>supply(s,type))throw Error('Stock épuisé · '+(parts[type]||links[type]).name)
 }
 for(const i of ids){
  if(!(i>=0&&i<42&&Number.isInteger(i))||!def(i))throw Error('Emplacement inconnu')
  check(nodes[i].type);group[i]=i
  for(const j of ids)if(i<j&&def(i).teeth&&def(j).teeth&&distance(i,j)===1){
   for(const level of [0,1]){
    const sum=teethAt(nodes[i],level)+teethAt(nodes[j],level)
    if(sum>60)throw Error('Collision '+(level?'en haut':'en bas')+' · '+label(i)+' et '+label(j))
    if(sum===60)edges.push({a:i,b:j,type:'mesh',level})
   }
  }
 }
 const seen=new Set(),paths=[]
 for(const e of edges){
  const {a,b,type}=e
  if(!nodes[a]||!nodes[b]||a===b)throw Error('Choisis deux pièces distinctes.')
  if(type!=='mesh')check(type)
  const key=[Math.min(a,b),Math.max(a,b),mechanical(e)].join()
  if(seen.has(key))throw Error('Ces pièces sont déjà reliées.')
  seen.add(key)
  if(type==='wire'){
   if(!def(a).electric||!def(b).electric)throw Error('Il faut deux bornes électriques.')
   continue
  }
  if(def(a).only||def(b).only)throw Error('Cette pièce reçoit uniquement des câbles.')
  if(type!=='mesh'){
   if(distance(a,b)>links[type].reach)throw Error(type==='shaft'?'L’axe exige deux cases voisines en ligne.':'Portée dépassée · '+links[type].reach+' cases')
   for(const [i,j] of [[a,b],[b,a]])if(['clutch','reverse','gearbox','governor'].includes(nodes[i].type)){
    if(nodes[i].dir%2?x(i)!==x(j):y(i)!==y(j))throw Error('Tourne la transmission en '+label(i)+' pour aligner ses ports.')
   }
   for(const i of ids)if(i!==a&&i!==b&&segment(a,b,i)<(def(i).teeth?Math.max(def(i).upper||0,def(i).teeth)/60+.12:.47))throw Error('Passage bloqué en '+label(i))
   if(paths.some(p=>!joins(e,p)&&crosses(e,p)))throw Error('Deux transmissions se croisent au même niveau.')
   paths.push(e)
  }
  if(group[a]===group[b])throw Error('Boucle mécanique · retire une liaison.')
  const old=group[b]
  for(const i of ids)if(group[i]===old)group[i]=group[a]
 }
 const sources=ids.filter(i=>def(i).source)
 if(new Set(sources.map(i=>group[i])).size<sources.length)throw Error('Deux moteurs sur le même arbre. Isole leurs réseaux.')
 const adj=Object.fromEntries(ids.map(i=>[i,[]]))
 for(const e of edges.filter(mechanical)){
  if([e.a,e.b].some(i=>nodes[i].type==='clutch'&&!nodes[i].on))continue
  for(const [a,b] of [[e.a,e.b],[e.b,e.a]]){
   const ratio=e.type==='mesh'?-teethAt(nodes[a],e.level)/teethAt(nodes[b],e.level):nodes[a].type==='reverse'?-1:nodes[a].type==='gearbox'?nodes[a].ratio||1:1
   adj[a].push({id:b,ratio,eff:(['gearbox','governor'].includes(nodes[a].type)?.95:1)*(1-(1-(e.type==='mesh'?.97:links[e.type].eff))*.8**(s.levels.bearings||0))})
  }
 }
 const trees=sources.map(root=>{
  const tree=[{id:root,ratio:1,eff:1}]
  for(const v of tree)for(const e of adj[v.id])if(e.id!==v.parent){
   const ratio=nodes[v.id].type==='governor'?Math.min(2,Math.max(.5,36/Math.abs(nodes[root].speed*v.ratio))):e.ratio
   tree.push({id:e.id,parent:v.id,ratio:v.ratio*ratio,eff:v.eff*e.eff})
  }
  return tree
 })
 return {ids,edges,trees}
}

export function drive(s,graph,regulated,dt){
 const output={power:0,capacity:0,wanted:0,overload:false}
 const nodes=s.nodes
 for(const i of graph.ids){
  const n=nodes[i]
  n.loss=0;n.torque=0;n.blocked=false;n.driven=false;n.over=false
 }
 for(const tree of graph.trees){
  const root=nodes[tree[0].id],cap=capacity(s,root)
  const cost=v=>{
   const n=nodes[v.id],part=parts[n.type]
   return (part.source?0:!n.on?0:part.load?part.load*(regulated.has(v.id)?.12:1):.55)*Math.abs(v.ratio)/v.eff
  }
  const branch={}
  for(let j=tree.length-1;j>=0;j--){
   const v=tree[j]
   branch[v.id]=(branch[v.id]||0)+cost(v)
   if(v.parent!=null)branch[v.parent]=(branch[v.parent]||0)+branch[v.id]
  }
  const load=branch[tree[0].id]
  const wanted=load*root.speed/30
  const factor=Math.min(1,cap/Math.max(.001,wanted))
  const inertia=tree.some(v=>nodes[v.id].type==='wheel')
  const target=root.on?root.speed*factor:0
  let rpm=root.rpm+(target-root.rpm)*(1-Math.exp(-dt/(inertia?root.on?1.25:3.2:.26)))
  // A flywheel charges only from actual headroom. It cannot deliver more
  // work than was stored, even when the branch is changed under load.
  const wheel=tree.find(v=>nodes[v.id].type==='wheel')
  const store=wheel&&nodes[wheel.id]
  const available=root.on?cap:0
  let power=load*rpm/30
  if(store){
   const balance=store.inertia||0
   const deposit=Math.max(-balance,Math.min(48-balance,dt*12,(available-power)*dt))
   store.inertia=balance+deposit
   power+=deposit/dt
   if(!root.on&&!load)rpm=0
  }
  if(power>available&&load>0){
   rpm=Math.max(0,rpm-(power-available)*30/load)
   power=available
  }
  if(!root.on&&!store)rpm=0
  if(root.on){
   output.capacity+=cap;output.wanted+=wanted
   output.power+=Math.max(0,power)
   if(factor<1&&!output.fault)output.fault={id:tree[0].id,wanted,cap,site:s.site||0}
   output.overload||=factor<1
  }
  for(const v of tree){
   const n=nodes[v.id]
   n.loss=1-v.eff;n.driven=true;n.over=root.on&&factor<1
   n.rpm=Math.abs(rpm)<.02?0:rpm*v.ratio
   // Available torque after the other branches draw their share at the valve setting.
   const spare=cap-(load-branch[v.id])*root.speed/30
   n.torque=Math.max(0,spare)*v.eff*30/(Math.PI*root.speed*Math.abs(v.ratio))
   n.blocked=n.type==='press'&&n.torque<5
   n.turn+=n.rpm*dt/60
  }
 }
 for(const i of graph.ids)if(!nodes[i].driven)nodes[i].rpm=0
 // Match a tooth to a gap, also on disconnected islands and after reassembly.
 const phased=new Set()
 function phase(i){
  phased.add(i)
  for(const e of graph.edges)if(e.type==='mesh'&&(i===e.a||i===e.b)){
   const j=i===e.a?e.b:e.a
   if(phased.has(j))continue
   const a=nodes[i],b=nodes[j],n=teethAt(b,e.level)
   b.turn=(Math.round(b.turn*n+a.turn*teethAt(a,e.level)-.5)+.5-a.turn*teethAt(a,e.level))/n
   phase(j)
  }
 }
 for(const i of graph.ids)if(parts[nodes[i].type].teeth&&!phased.has(i))phase(i)
 return output
}
