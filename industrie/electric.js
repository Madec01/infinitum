import {storage} from './districts.js'
import {parts} from './parts.js'

// Cables are two-conductor runs. Every connected island has its own bus.
// Route transfers along a shortest path for the live current indicators.
export function buses(s,graph){
 const adj=new Map(),networks=[]
 for(const i of graph.ids)if(parts[s.nodes[i].type].electric)adj.set(i,[])
 for(const e of graph.edges)if(e.type==='wire'){
  if([e.a,e.b].some(i=>s.nodes[i].type==='relay'&&!s.nodes[i].on))continue
  adj.get(e.a).push([e.b,e]);adj.get(e.b).push([e.a,e])
 }
 const seen=new Set()
 for(const i of adj.keys()){
  if(seen.has(i))continue
  const ids=[i];seen.add(i)
  for(const a of ids)for(const [b] of adj.get(a))if(!seen.has(b)){seen.add(b);ids.push(b)}
  const by=type=>ids.filter(k=>s.nodes[k].type===type)
  const loads=ids.filter(k=>parts[s.nodes[k].type].watts)
  loads.sort((a,b)=>Number(s.nodes[b].priority)-Number(s.nodes[a].priority)||a-b)
  networks.push({ids,adj,loads,storage:by('battery'),sources:by('dynamo'),controllers:by('auto')})
 }
 return networks
}
function transfer(net,start,end,amount){
 const visited=new Map([[start,null]])
 for(const [a] of visited){
  if(a===end)break
  for(const [b,e] of net.adj.get(a))if(!visited.has(b))visited.set(b,[a,e])
 }
 while(end!==start){
  const [from,e]=visited.get(end)
  e.flow+=(e.a===from?1:-1)*amount
  end=from
 }
}
export function regulate(s,networks){
 const result=new Set()
 for(const n of networks){
  if(!n.controllers.some(i=>s.nodes[i].on)||!n.storage.length)continue
  const auto=s.nodes[n.controllers[0]]
  const charge=n.storage.reduce((a,i)=>a+s.nodes[i].charge,0)/n.storage.length
  if(charge>.95*(storage(s)))auto.idle=true
  if(charge<.4*(storage(s)))auto.idle=false
  if(auto.idle)for(const i of n.sources)result.add(i)
 }
 return result
}
export function distribute(s,graph,networks,idle,dt){
 const nodes=s.nodes
 const r={generated:0,used:0,waste:0,stored:0,lamps:0,winches:0,auto:false}
 for(const e of graph.edges)if(e.type==='wire')e.flow=0
 for(const net of networks){
  for(const i of net.ids){nodes[i].watts=0;nodes[i].idleDynamo=idle.has(i)}
  const supply=net.sources.map(i=>{
   const n=nodes[i]
   n.watts=idle.has(i)||!n.on?0:Math.min(30,.4*(1+.08*(s.levels.dynamo||0)+(s.city?.[2]?.06:0))*Math.abs(n.rpm))
   r.generated+=n.watts
   return {id:i,left:n.watts}
  })
  const batteries=net.storage.map(id=>({id,left:Math.min(18,nodes[id].charge/dt)}))
  function draw(from,id,demand){
   for(const src of from){
    if(demand<=0)break
    const amount=Math.min(src.left,demand)
    if(!amount)continue
    transfer(net,src.id,id,amount)
    if(nodes[src.id].type==='battery'){
     const battery=nodes[src.id]
     battery.charge=Math.max(0,battery.charge-amount*dt)
     battery.watts-=amount
    }
    src.left-=amount;demand-=amount
   }
  }
  const available=list=>list.reduce((v,k)=>v+k.left,0)
  for(const id of net.loads){
   const n=nodes[id],need=parts[n.type].watts
   const incoming=available(supply)+available(batteries)
   n.fault=''
   if(!n.on)continue
   if(incoming+1e-8<need){
    n.fault=!net.sources.length&&!net.storage.length?'Aucune source sur ce circuit':
     incoming===0?'Ligne sans courant · '+need+' W requis':
     incoming.toFixed(1)+' / '+need+' W disponibles · vérifie la priorité'
    continue
   }
   n.watts=need;r.used+=need
   if(n.type==='lamp')r.lamps++
   else {r.winches++;n.turn+=dt*.45}
   draw([...supply,...batteries],id,need)
  }
  for(const id of net.storage){
   const b=nodes[id],gain=Math.min(18,(storage(s)-b.charge)/dt,available(supply))
   draw(supply,id,gain);b.charge+=gain*dt;b.watts+=gain;r.stored+=b.charge
  }
  r.waste+=available(supply)
  for(const id of net.controllers){
   nodes[id].powered=nodes[id].on&&(net.sources.some(i=>nodes[i].watts>0)||net.storage.some(i=>nodes[i].charge>0))
   if(nodes[id].powered)r.auto=true
  }
 }
 return r
}
