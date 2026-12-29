import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,stats,status,tick,advance} from './story.js'

test('Campaign from empty bench to heartbeat, without motor upgrades',()=>{
 const s=initial()
 for(let i=0;i<12;i++){
  assert.equal(s.step,i)
  if(i===4) {assert.equal(advance(s),false);s.ratio=1}
  if(i===5||i===8)s.ratio=3
  if(i===6||i===9)s.ratio=2
  if(i===7){
   tick(s,1);assert.equal(s.work,0)
   s.offset=0
  }
  if(i===9)s.on[2]=true
  if(i===10)s.ratio=1
  if(i===11){
   s.ratio=4
   assert.equal(status(s).menu,'machines')
   s.on[0]=false
  }
  for(let n=0;n<3600&&!status(s).ready;n++)tick(s,1/30)
  assert.ok(advance(s),'step '+i)
 }
 assert.equal(s.step,12)
 assert.equal(advance(s),false)
})
test('Clutch stops work and frees power',()=>{
 const s={...initial(),step:5,ratio:0}
 const p=stats(s)
 s.on[1]=false
 tick(s,1)
 assert.equal(s.spin[1],0)
 assert.ok(stats(s).demand<p.demand)
 s.on[0]=false
 const charge=s.charge
 tick(s,1);assert.equal(s.charge,charge)
})
test('No power from a stalled bench, battery bounded and debited once',()=>{
 const s=initial()
 tick(s,5);assert.equal(s.charge,0)
 advance(s);advance(s)
 for(let i=0;i<500;i++)tick(s,.5)
 assert.equal(s.charge,1200)
 advance(s);assert.equal(s.charge,1120)
})
