import {available,ship} from './routes.js'
import {local,normalize,visit,expand,sites} from './areas.js'
import {track,restore} from './districts.js'
import {control,programmable} from './control.js'
import {initialEconomy,acquire,produce,samples,improve,pay} from './economy.js'
import {stamp} from './plans.js'
import {parts,node,orders} from './parts.js'
import {topology,drive} from './mechanical.js'
import {buses,regulate,distribute} from './electric.js'

export function empty(){
 return {version:31,site:0,others:[],rules:[],...initialEconomy(),upgrade:0,stock:0,nodes:{},edges:[],done:[false,false,false],tier:0,goods:[0,0,0],
  earned:[false,false,false],peakSize:0,peakMotors:0,seconds:0,energy:0,generated:0,consumed:0,wasted:0,made:0,water:0,
  history:[],parcels:[],serial:0}
}
export function starter(){
 const s=empty()
 for(const [i,t] of [[15,'engine'],[16,'drill']])s.nodes[i]=node(t)
 s.edges=[{a:15,b:16,type:'shaft'}]
 return s
}
export function compile(s){
 const graph=circuit(s)
 graph.areas=sites(s).map(site=>{
  if(site===s)return {view:s,site,g:graph}
  // Local mechanics, timers and freight. Shared inventories and technology via the parent.
  const view=Object.assign(Object.create(s),local(site))
  return {view,site,g:circuit(view)}
 })
 return graph
}
function circuit(s){
 const graph=topology(s)
 graph.networks=buses(s,graph)
 return graph
}
export function edit(s,cmd){
 const v=structuredClone(s),{kind,id,type,to}=cmd
 const cut=i=>{v.rules=v.rules?.filter(r=>r.target!=i);delete v.nodes[i];v.edges=v.edges.filter(e=>e.a!==i&&e.b!==i)}
 const n=v.nodes[id]
 normalize(v)
 if(kind==='visit')visit(v,id)
 else if(kind==='expand')expand(v,cmd.copy)
 else if(kind==='stamp')stamp(v,cmd.plan,id)
 else if(kind==='place'){
  if(n&&!cmd.replace)throw Error('Socle occupé · touche une case libre.')
  v.nodes[id]=node(type);v.nodes[id].dir=cmd.dir||0;v.nodes[id].plane=cmd.plane||0
  acquire(v)
  if(n){
   if(type!==n.type)v.rules=v.rules?.filter(r=>r.target!=id)
   const links=v.edges.filter(e=>e.a===id||e.b===id)
   v.edges=v.edges.filter(e=>e.a!==id&&e.b!==id)
   for(const e of links){
    v.edges.push(e)
    try{topology(v)}catch{v.edges.pop()}
   }
  }
 }else if(kind==='move'){
  if(!n||v.nodes[to])throw Error('Choisis un socle libre.')
  for(const r of v.rules||[])if(r.target==id)r.target=String(to)
  cut(id);v.nodes[to]=n;n.dir=cmd.dir??n.dir
 }else if(kind==='remove')cut(id)
 else if(kind==='link')v.edges.push({a:id,b:to,type})
 else if(kind==='unlink')v.edges.splice(cmd.index,1)
 else if(kind==='lift')n.plane=n.plane?0:1
 else if(kind==='shift'&&n.type==='gearbox'&&[.5,1,1.5,2].includes(cmd.ratio))n.ratio=cmd.ratio
 else if(kind==='rotate')n.dir=(n.dir+1)%4
 else if(kind==='toggle')n.on=!n.on
 else if(kind==='priority')n.priority=!n.priority
 else if(kind==='valve')n.speed=cmd.speed
 else if(kind==='route'&&available(v)&&[-1,0,1,2].includes(id)){
  v.km??=[0,0,0];v.track??=[0,0,0];v.route=id;v.stop=''
 }
 else if(kind==='restore')restore(v,id)
 else if(kind==='upgrade')improve(v,type)
 else if(kind==='reserve')v.reserve[id]=Math.max(0,Math.floor(cmd.qty)||0)
 else if(kind==='rule'&&programmable(v)){
  v.rules??=[]
  if(v.rules.length>=32)throw Error('32 règles par établi')
  v.rules.push(cmd.rule);v.manual=false
 }
 else if(kind==='manual')v.manual=!v.manual
 else if(kind==='dropRule')v.rules.splice(id,1)
 else if(kind==='clear'){v.nodes={};v.edges=[];v.rules=[]}
 else if(kind==='next'&&v.earned.every(Boolean)&&v.tier<2){
  v.peakSize=0;v.peakMotors=0;v.tier++;v.goods=[0,0,0];v.earned=[false,false,false]
 }else throw Error('Commande indisponible')
 acquire(v)
 v.stock=v.bins[2];v.goods[0]=v.stock
 compile(v)
 return v
}
export function deliver(s,k){
 const [name,target]=orders[s.tier][k]
 if(s.earned[k]||s.goods[k]+1e-6<target)return false
 if(k===0){if(s.bins[2]<target)return false;pay(s,2,target);s.stock=s.bins[2]}
 if(k===2&&!s.done[2])s.owned.engine=(s.owned.engine||0)+1
 if(s.tier>0){
  const gift=[['furnace','pump','battery'],['gearbox','governor','assembly']][s.tier-1][k]
  s.owned[gift]=(s.owned[gift]||0)+1
 }
 s.goods[k]-=target;s.earned[k]=true;s.done[k]=true
 const size=Object.keys(s.nodes).length
 const powered=Object.values(s.nodes).filter(n=>parts[n.type].source&&n.on).length
 const medal=[s.peakSize<=6,s.peakMotors===1,s.generated>0&&s.wasted<=.1*s.generated][k]
 s.history.push({name,size:Math.max(s.peakSize,size),powered,time:s.seconds,energy:s.energy,medal})
 s.serial++
 return true
}
export function tick(s,graph,dt){
 const out={power:0,capacity:0,wanted:0,overload:false,generated:0,used:0,waste:0,stored:0,lamps:0,winches:0,auto:false,
  pumping:false,pressing:false,water:0,watts:0,rate:0,deficit:false,automatic:0,peakCharge:0,output:0,lifting:false}
 let pumps=0,presses=0,flow=0,motors=0,count=0,fast=false
 const pending=[0,0,0,0]
 for(const {site} of graph.areas)for(const p of site.parcels)pending[p.out]+=p.qty
 for(const {view:v,site,g} of graph.areas){
  if(control(v,dt,(_,k)=>deliver(s,k)))Object.assign(g,circuit(v))
  const idle=regulate(v,g.networks)
  const m=drive(v,g,idle,dt),e=distribute(v,g,g.networks,idle,dt)
  if(site===s)out.local={...m,...e}
  for(const key of ['power','capacity','wanted'])out[key]+=m[key]
  for(const key of ['generated','used','waste','stored','lamps','winches'])out[key]+=e[key]
  out.fault??=m.fault
  out.overload||=m.overload;out.auto||=e.auto
  out.peakCharge=Math.max(out.peakCharge,e.stored)
  const before=s.gross[3]
  produce(v,g,dt,s,pending)
  if(v.rules?.length&&!v.manual||e.auto)out.automatic+=s.gross[3]-before
  for(const i of g.ids){
   const n=v.nodes[i],rpm=Math.abs(n.rpm)
   if(parts[n.type].watts&&n.fault)out.deficit=true
   if(n.type==='assembly')out.output+=n.rate
   if(n.type==='pump'&&n.on&&rpm>=35.95){
    pumps++;flow+=Math.min(72,rpm)/30;fast||=rpm>=47.95
   }
   if(n.type==='press'&&n.on&&!n.blocked&&rpm>1){presses++;out.rate+=n.rate}
  }
  count+=g.ids.length
  motors+=g.trees.filter(tree=>v.nodes[tree[0].id].on).length
  site.running=!!(m.capacity||e.used)
  if(site!==s)for(const k of ['clock','phase','scan','parcels','freight'])site[k]=v[k]
 }
 const light=out.lamps>0,hoist=out.winches>0
 out.lifting=hoist&&fast
 out.pumping=light&&pumps>0&&(s.tier===0||(s.tier===1?hoist:presses>0))
 out.pressing=presses>0&&(s.tier===0||s.tier===1&&light||s.tier===2&&out.pumping)
 if(out.pressing&&!s.earned[0])s.peakSize=Math.max(s.peakSize||0,count)
 if(out.pumping&&!s.earned[1])s.peakMotors=Math.max(s.peakMotors||0,motors)
 out.water=out.pumping?flow:0
 out.watts=s.tier===0?out.used:hoist&&(s.tier===1||light&&out.generated<.001)?14*out.winches:0
 ship(s,out,dt);samples(s,dt);track(s,dt,out)
 s.stock=s.goods[0]=s.bins[2]
 s.goods[1]+=out.water*dt;s.goods[2]+=out.watts*dt
 s.water+=out.water*dt;s.seconds+=dt
 s.energy+=out.power*dt;s.generated+=out.generated*dt;s.consumed+=out.used*dt;s.wasted+=out.waste*dt
 if(out.auto)for(let k=0;k<3;k++)deliver(s,k)
 return out
}
