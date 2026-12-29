import {track,restore} from './districts.js'
import {control,programmable} from './control.js'
import {initialEconomy,acquire,produce,samples,improve,pay} from './economy.js'
import {stamp} from './plans.js'
import {parts,node,orders,upgradeCost} from './parts.js'
import {topology,drive} from './mechanical.js'
import {buses,regulate,distribute} from './electric.js'

export function empty(){
 return {version:31,rules:[],...initialEconomy(),upgrade:0,stock:0,nodes:{},edges:[],done:[false,false,false],tier:0,goods:[0,0,0],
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
 const graph=topology(s)
 graph.networks=buses(s,graph)
 return graph
}
export function edit(s,cmd){
 const v=structuredClone(s),{kind,id,type,to}=cmd
 const cut=i=>{v.rules=v.rules?.filter(r=>r.target!=i);delete v.nodes[i];v.edges=v.edges.filter(e=>e.a!==i&&e.b!==i)}
 const n=v.nodes[id]
 if(kind==='stamp')stamp(v,cmd.plan,id)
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
 else if(kind==='restore')restore(v,id)
 else if(kind==='upgrade')improve(v,type)
 else if(kind==='reserve')v.reserve[id]=cmd.qty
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
 if(control(s,dt,deliver))Object.assign(graph,compile(s))
 const idle=regulate(s,graph.networks)
 const m=drive(s,graph,idle,dt),e=distribute(s,graph,graph.networks,idle,dt)
 const pumps=graph.ids.filter(i=>s.nodes[i].type==='pump'&&s.nodes[i].on&&Math.abs(s.nodes[i].rpm)>=35.95)
 const presses=graph.ids.filter(i=>s.nodes[i].type==='press'&&s.nodes[i].on&&!s.nodes[i].blocked&&Math.abs(s.nodes[i].rpm)>1)
 const light=e.lamps>0,hoist=e.winches>0
 const pumping=light&&pumps.length>0&&(s.tier===0||(s.tier===1?hoist:presses.length>0))
 const pressing=presses.length>0&&(s.tier===0||s.tier===1&&light||s.tier===2&&pumping)
 if(pressing&&!s.earned[0])s.peakSize=Math.max(s.peakSize||0,graph.ids.length)
 if(pumping&&!s.earned[1])s.peakMotors=Math.max(s.peakMotors||0,graph.trees.filter(tree=>s.nodes[tree[0].id].on).length)
 const water=pumping?pumps.reduce((a,i)=>a+Math.min(72,Math.abs(s.nodes[i].rpm))/30,0):0
 const watts=s.tier===0?e.used:hoist&&(s.tier===1||light&&e.generated<.001)?14*e.winches:0
 const start=s.gross[3]
 produce(s,graph,dt);samples(s,dt)
 track(s,dt,{lamps:e.lamps,deficit:graph.ids.some(i=>parts[s.nodes[i].type].watts&&s.nodes[i].fault),
  automatic:(s.rules?.length&&!s.manual||e.auto)?s.gross[3]-start:0,
  lifting:hoist&&pumps.some(i=>Math.abs(s.nodes[i].rpm)>=47.95),peakCharge:e.stored,
  output:graph.ids.reduce((a,i)=>a+(s.nodes[i].type==='assembly'?s.nodes[i].rate:0),0)})
 s.goods[0]=s.bins[2]
 s.goods[1]+=water*dt;s.goods[2]+=watts*dt
 s.water+=water*dt;s.seconds+=dt
 s.energy+=m.power*dt;s.generated+=e.generated*dt;s.consumed+=e.used*dt;s.wasted+=e.waste*dt
 if(e.auto)for(let k=0;k<3;k++)deliver(s,k)
 return {...m,...e,pumping,pressing,water,watts,rate:presses.reduce((v,i)=>v+(s.nodes[i].rate||0),0)}
}
