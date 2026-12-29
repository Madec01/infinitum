import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,buy} from './sim.js'
import {save,restore} from './save.js'
const data=new Map()
globalThis.localStorage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)}
test('Reprise unique, retour horloge et sauvegarde de secours',()=>{
 const s=fresh();s.rings[0].pos=0;s.stock.ingot=10;buy(s,'motor')
 s.date-=8000;save(s)
 let loaded=restore().s
 assert.equal(loaded.stock.ingot,1)
 save(loaded)
 assert.equal(restore().s.stock.ingot,1)
 loaded.date+=60000;save(loaded)
 assert(restore().dt<0)
 data.set('madec.infinitum.save','{')
 assert.equal(restore().s.stock.ingot,1)
})
