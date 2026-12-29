import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,advance,buy,work,demo,rate,speed} from './sim.js'
test('Premier lingot et un seul fer en huit secondes',()=>{
 const s=fresh()
 assert.equal(work(s,0,true),'Aucun gisement')
 s.rings[0].pos=0
 for(let i=0;i<10;i++)work(s,0,true)
 assert(buy(s,'motor'))
 advance(s,7999);assert.equal(s.stock.ingot,0)
 advance(s,1);assert.equal(s.stock.ingot,1)
})
test('Bac plein, priorité minerai puis presse',()=>{
 const s=demo();s.mode='bac';s.bins[0]=2
 const before=s.stock.plate
 work(s);assert.equal(s.stock.plate,before+1);assert.equal(s.bins[0],1)
 work(s);assert.equal(s.bins[0],1)
})
test('Panne, manivelle et arrêt prioritaire Est',()=>{
 const s=demo();s.stock.energy=0
 assert.match(work(s),/Panne/)
 assert.equal(work(s,0,true),'plate')
 s.rule.enabled=true
 assert.equal(work(s,1),'Poste suspendu')
 advance(s,2000)
 assert.equal(s.rings[0].slots[3],'copper')
 s.stock.plate=40;advance(s,8000);assert.equal(s.rings[0].slots[3],'copper')
 s.stock.plate=10;advance(s,8000);assert.equal(s.rings[0].slots[3],'iron')
})
test('Compression, reprise, modification et bilan matière',()=>{
 const s=demo()
 assert(buy(s,'parent'));assert.equal(s.stock.plate,12)
 const t=structuredClone(s)
 advance(s,60000)
 for(let i=0;i<3600;i++)advance(t,Math.round((i+1)*1000/60)-t.t)
 assert.deepEqual(t,s)
 assert.equal(s.stock.core,15)
 assert.equal(s.stock.plate,12+rate(s,'plate',1)-2*s.stock.core)
 const loaded=JSON.parse(JSON.stringify(s))
 loaded.rings[0].slots.fill(null);advance(loaded,300000)
 assert.equal(loaded.stock.core,15+Math.floor(s.stock.plate/2))
 assert.equal(loaded.stock.plate,s.stock.plate%2)
})
test('Cycle complet sans démo, alimentation durable et long terme',()=>{
 let s=fresh();s.rings[0].pos=0
 for(let i=0;i<10;i++)work(s,0,true)
 assert(buy(s,'motor'))
 s.rings[0].slots.fill('iron');advance(s,34000)
 assert(buy(s,'station'));assert(buy(s,'press'))
 s.rings[0].slots.fill('wood');s.rings[1].slots[0]='saw'
 advance(s,8000);assert(buy(s,'storage'))
 s.focus='science';s.link=true;speed(s,0,2000)
 s.rings[0].pos=s.rings[1].pos=0
 s.rings[0].slots=['iron','iron','iron','coal']
 s.rings[1].slots=['furnace','furnace','furnace','generator']
 advance(s,1600000);assert(buy(s,'parent'))
 advance(s,86400000)
 assert.equal(s.stock.core,1000);assert(s.history.length<500)
 assert(Object.values(s.stock).every(Number.isSafeInteger))
})
