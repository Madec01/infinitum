import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,stats,status,tick,advance,restore,connect,lines,installed} from './story.js'
import {selectPin,resetBoard} from './board.js'

test('Entire campaign without upgrades, including electricity deliveries',()=>{
 const s=initial()
 let elapsed=0
 for(let i=0;i<26;i++){
  assert.equal(s.step,i)
  if(i===1)s.steam=30
  if(i===3||i===16||i===21)s.ratio=3
  if(i===5||i===8||i===20){
   for(const l of lines.slice(...(i===5?[0,2]:i===8?[2,5]:[5,7])))assert.ok(connect(s,...l))
  }
  if(i===6)s.on[0]=false
  if(i===8)s.closed=true
  if(i===9)s.on[0]=true
  if(i===11||i===15||i===23)s.ratio=1
  if(i===12){assert.equal(advance(s),false);s.ratio=0}
  if(i===13)s.on[1]=false
  if(i===18||i===22)s.ratio=2
  if(i===19){tick(s,1);assert.equal(s.work,0);s.offset=0}
  if(i>=21&&i<=23)s.route=i-20
  if(i===22)s.on[2]=true
  if(i===25){
   s.ratio=4
   assert.equal(status(s).menu,'machines')
   s.on[0]=false
  }
  for(let n=0;n<6000&&!status(s).ready;n++){tick(s,1/30);elapsed+=1/30}
  assert.ok(advance(s),'step '+i+' '+JSON.stringify(status(s)))
 }
 assert.ok(elapsed>180)
 assert.equal(advance(s),false)
})
test('Steam and pignons are learned before any appliance appears',()=>{
 const s=initial()
 advance(s);tick(s,10)
 assert.equal(s.work,0)
 assert.equal(stats(s).rpm,15)
 assert.ok(installed(s).every(x=>!x))
 assert.equal(connect(s,'0','1'),false)
 assert.equal(s.charge,0)
})
test('Two conductors required, polarity checked, disconnect stops charging',()=>{
 const s={...initial(),step:5,steam:30,rpm:30}
 resetBoard()
 for(const id of '0301')selectPin(s,id)
 assert.deepEqual(s.wires,['01'])
 tick(s,1);assert.equal(s.charge,0)
 assert.equal(connect(s,'4','5'),false)
 assert.ok(connect(s,'3','2'))
 tick(s,1);assert.equal(s.charge,9)
 selectPin(s,'0');tick(s,2);assert.equal(s.charge,9)
 assert.equal(stats(s).charging,false)
})
test('A switched lamp consumes stored energy and goes dark on an open circuit',()=>{
 const s={...initial(),step:8,charge:12,wires:lines.slice(0,5),on:[false,true,true,true,true]}
 tick(s,1);assert.equal(s.charge,12)
 s.closed=true
 tick(s,1);assert.equal(s.charge,10)
 assert.equal(stats(s).lit,true)
 s.wires.pop()
 assert.equal(stats(s).lit,false)
 tick(s,1);assert.equal(s.charge,10)
 connect(s,'8','9')
 tick(s,6)
 assert.equal(s.charge,0)
 assert.equal(stats(s).lit,false)
 assert.equal(status(s).menu,'machines')
})
test('Distribution requires the correct line, route and sufficient energy',()=>{
 const s={...initial(),step:21,steam:30,on:[true,false,false,true,false],wires:lines.slice(),ratio:3,rpm:45,charge:100}
 tick(s,1);assert.equal(s.work,0)
 s.route=1;tick(s,1);assert.equal(s.work,24)
 s.wires.pop();tick(s,1);assert.equal(s.work,24)
 assert.equal(status(s).menu,'board')
})
test('Old campaign progress is migrated and a saved partial circuit remains partial',()=>{
 const s=restore({step:10,charge:310,ratio:1})
 assert.equal(s.step,23)
 assert.equal(s.charge,310)
 assert.equal(stats(s).lit,true)
 s.wires.pop()
 assert.deepEqual(restore(JSON.parse(JSON.stringify(s))),s)
})
