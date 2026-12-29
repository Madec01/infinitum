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
