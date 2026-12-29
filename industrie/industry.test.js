import test from 'node:test'
import assert from 'node:assert/strict'
import {starter,edit,compile,tick,deliver} from './atelier.js'
import {node} from './parts.js'
import {decode} from './atelier-save.js'
import {plan} from './plans.js'
export function line(){
 let s=starter()
 for(const [id,type] of [[17,'furnace'],[18,'press'],[19,'assembly']]){
  s=edit(s,{kind:'place',id,type})
  s=edit(s,{kind:'link',id:id-1,to:id,type:'shaft'})
 }
 return edit(s,{kind:'toggle',id:15})
}
function advance(s,seconds){
 const g=compile(s)
 for(let i=0;i<seconds*10;i++)tick(s,g,.1)
}
function balance(s){
 assert.deepEqual(s.bins,s.gross.map((v,i)=>v+starter().bins[i]-s.inputs[i]-s.spent[i]))
 assert(s.bins.every(n=>n>=0))
}
test('first production, purchases, dismantling, reload, blueprint and recovery',()=>{
 let s=line()
 advance(s,18)
 assert(s.bins[3]>=3)
 assert(deliver(s,0))
 s=edit(s,{kind:'upgrade',type:'motor'})
 s.reserve[2]=24;advance(s,18)
 const p=plan(s),before=structuredClone(s)
 s=edit(s,{kind:'stamp',plan:p,id:29})
 assert.equal(s.owned.engine,1)
 assert.equal(before.bins[3]-s.bins[3],4)
 balance(s)
 s=decode(JSON.stringify(s))
 advance(s,120)
 balance(s)
 const cleared=edit(s,{kind:'clear'})
 const restored=edit(cleared,{kind:'stamp',plan:p,id:0})
 assert.deepEqual(restored.bins,s.bins)
 advance(restored,10);balance(restored)
})
test('no free products, no battery cloning or purchase on rejected edit',()=>{
 const s=starter()
 s.nodes[16]=node('press');s.bins[1]=0;s.nodes[15].on=true
 advance(s,30);assert.equal(s.made,0)
 s.nodes[0]=node('battery');s.nodes[0].charge=80
 assert.equal(edit(s,{kind:'stamp',id:1,plan:plan(s,[0])}).nodes[1].charge,0)
 const snapshot=structuredClone(s)
 assert.throws(()=>edit(s,{kind:'place',type:'engine',id:17}))
 assert.deepEqual(s,snapshot)
})
import {forecast,delta} from './diagnostic.js'
test('forecasts see overload and leave the ledger untouched',()=>{
 const s=line(),snapshot=structuredClone(s)
 const b=edit(s,{kind:'valve',id:15,speed:60})
 assert.match(delta(forecast(s),forecast(b),18),/surcharge/)
 assert.deepEqual(s,snapshot)
})
test('two levels mesh independently and deliver two successive speed changes',()=>{
 let s=starter()
 s.bins[3]=3
 for(const [id,type,plane] of [[17,'g40'],[18,'compound'],[19,'g20',1]])s=edit(s,{kind:'place',id,type,plane})
 s=edit(s,{kind:'link',id:16,to:17,type:'shaft'})
 s.nodes[15].on=true;advance(s,5)
 assert.equal(Math.round(s.nodes[19].rpm),120)
 assert.equal(Math.round(s.nodes[18].rpm),-60)
 assert(s.nodes[19].torque<s.nodes[17].torque)
 assert.throws(()=>edit(s,{kind:'place',id:25,type:'g40',plane:1}),/Collision/)
 const p=plan(s)
 assert.equal(p.cells.at(-1).plane,1)
})
test('gearbox, regulated output, open clutch, loop and dismantling',()=>{
 let s=starter()
 s.bins[3]=6
 for(const [id,type] of [[17,'gearbox'],[18,'governor'],[19,'clutch'],[20,'pump']]){
  s=edit(s,{kind:'place',id,type})
  s=edit(s,{kind:'link',id:id-1,to:id,type:'shaft'})
 }
 s=edit(s,{kind:'shift',id:17,ratio:1.5})
 s.nodes[15].on=true
 advance(s,8)
 assert.equal(Math.round(s.nodes[18].rpm),45)
 assert.equal(Math.round(s.nodes[20].rpm),36)
 assert.throws(()=>edit(s,{kind:'link',id:15,to:16,type:'belt'}))
 s=edit(s,{kind:'toggle',id:19})
 advance(s,1);assert.equal(s.nodes[20].rpm,0)
 s=edit(s,{kind:'remove',id:17});advance(s,1)
 assert.equal(s.nodes[18].rpm,0)
})
import {resume,load,save} from './atelier-save.js'
const rule=(target,when,on=true,delay=0)=>({target:String(target),when,and:[-1,'lt',0],on,delay})
test('industrial control can alternate battery charge, shed load and stop',()=>{
 const s=starter()
 s.nodes[16]=node('dynamo');s.nodes[17]=node('battery');s.nodes[18]=node('lamp')
 s.edges.push({a:16,b:17,type:'wire'},{a:17,b:18,type:'wire'})
 s.nodes[15].on=true
 s.rules=[rule(16,[0,'lt',30]),rule(16,[0,'ge',90],false)]
 for(const r of s.rules)r.type='dynamo'
 advance(s,35);assert(!s.nodes[16].on);assert(s.nodes[17].charge>130)
 advance(s,20);assert(s.nodes[16].on)
 s.manual=true;advance(s,40);assert(s.nodes[16].on)
})
test('sequencer, multiple conditions and local rule copy',()=>{
 const s=line()
 const stop=rule(16,[7,'eq',1],false,1)
 stop.type='drill';stop.and=[1,'ge',4]
 s.rules=[rule('step',[8,'ge',4],1),stop]
 advance(s,3);assert(s.nodes[16].on)
 advance(s,5);assert(!s.nodes[16].on)
 const p=plan(s,[16])
 assert.equal(p.rules.length,1)
 const v=edit(s,{kind:'stamp',plan:p,id:25})
 assert.equal(v.rules.at(-1).target,'25')
})
test('offline replay capped, a variant does not gain resources on load',()=>{
 const s=line()
 s.savedAt=1000
 assert.equal(resume(s,5000),0)
 s.rules=[rule('send',[6,'ge',1])]
 assert.equal(resume(s,7205000),1800)
 assert(s.done[0]);balance(s)
 assert.equal(resume(s,7205000),0)
 const map=new Map()
 globalThis.localStorage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}
 save(s,'1');assert.deepEqual(load('1').bins,s.bins)
 assert.equal(load('1').savedAt,0)
 delete globalThis.localStorage
})
import {limit,batch} from './economy.js'
import {storage} from './districts.js'
test('city milestones consume real resources once and unlock distinct capacities',()=>{
 let s=line()
 advance(s,100)
 const slots=limit(s,2)
 assert.throws(()=>edit(s,{kind:'restore',id:6}))
 s.reserve[1]=48;s.reserve[2]=48
 advance(s,110)
 s=edit(s,{kind:'restore',id:0})
 assert.equal(limit(s,2),1.5*slots)
 assert.throws(()=>edit(s,{kind:'restore',id:0}))
 balance(s)
 s.nodes[21]=node('battery');s.nodes[22]=node('battery');s.nodes[23]=node('battery')
 for(const id of [21,22,23])s.nodes[id].charge=180
 s.reserve[2]=48
 advance(s,250)
 s=edit(s,{kind:'restore',id:1})
 assert.equal(batch(s,'drill')[2],6)
 assert.equal(storage(s),200)
 balance(s)
})
import {sites} from './areas.js'
test('two distant workshops, freight and production continue unchanged when switching',()=>{
 let s=line()
 advance(s,30)
 s=edit(s,{kind:'remove',id:19})
 s=edit(s,{kind:'remove',id:18})
 s=edit(s,{kind:'expand'})
 s=edit(s,{kind:'place',id:0,type:'engine'})
 s=edit(s,{kind:'place',id:1,type:'press'})
 s=edit(s,{kind:'link',id:0,to:1,type:'shaft'})
 s=edit(s,{kind:'toggle',id:0})
 const a=decode(JSON.stringify(s)),b=edit(s,{kind:'visit',id:0})
 const old=a.gross[2]
 advance(a,100);advance(b,100)
 assert(a.gross[2]>old+70)
 assert.deepEqual(a.bins,b.bins)
 assert.deepEqual(a.gross,b.gross)
 assert(sites(a).every(v=>v.running&&v.freight>0))
 balance(a);balance(b)
})
test('expansion cloning costs, copied designs and saturated stores',()=>{
 let s=line()
 advance(s,230)
 const previous=structuredClone(s)
 s=edit(s,{kind:'expand',copy:true})
 assert.equal(previous.bins[3]-s.bins[3],9)
 assert.equal(s.site,1)
 assert.equal(s.parcels.length,0)
 advance(s,300)
 assert(s.bins.every((v,i)=>v<=limit(s,i)))
 balance(s)
 assert.throws(()=>edit(s,{kind:'expand'}),/quartier/)
})
import {quote} from './areas.js'
test('copy quote equals payment and undo cannot duplicate any material',()=>{
 let s=line()
 advance(s,180)
 const fees=quote(s)
 const old=structuredClone(s)
 const v=edit(s,{kind:'expand',copy:true})
 assert.deepEqual(fees,s.bins.map((q,i)=>q-v.bins[i]))
 advance(v,30)
 balance(v)
 assert.deepEqual(s,old)
})
test('overload diagnosis names the specific motor even with spare global capacity',()=>{
 let s=line()
 s.nodes[15].speed=60
 s.nodes[30]=node('turbine')
 s.done[0]=true;s.nodes[30].on=true
 const r=tick(s,compile(s),.1)
 assert.equal(r.fault.id,15)
 assert(r.fault.wanted>r.fault.cap)
 assert(r.wanted<r.capacity)
})
test('regional shipments respect reserves and need a live treuil',()=>{
 let s=line()
 advance(s,200)
 s.city=[true,true,true,true,true,false,false,false]
 s=edit(s,{kind:'route',id:0})
 advance(s,12);assert.equal(s.km[0],0)
 s=edit(s,{kind:'place',id:0,type:'engine'})
 s=edit(s,{kind:'place',id:1,type:'dynamo'})
 s=edit(s,{kind:'place',id:2,type:'winch'})
 s=edit(s,{kind:'link',id:0,to:1,type:'shaft'})
 s=edit(s,{kind:'link',id:1,to:2,type:'wire'})
 s=edit(s,{kind:'valve',id:0,speed:45})
 s=edit(s,{kind:'toggle',id:0})
 s.reserve[3]=90
 advance(s,80);assert.equal(s.km[0],0)
 s.reserve=[0,0,0,0]
 advance(s,60);assert(s.km[0]>0);balance(s)
})
