import test from 'node:test'
import assert from 'node:assert/strict'
import {starter,compile,tick,edit,deliver} from './atelier.js'
import {parts,links} from './parts.js'
import {lesson,catalog,notebook} from './guide.js'

test('Une fiche par machine et liaison, consultable après la découverte',()=>{
 const journal=notebook()
 for(const k of Object.keys({...parts,...links})){
  assert.equal(journal.discover(k),true)
  assert.equal(journal.discover(k),false)
  assert.ok(catalog[k][1].length>25)
 }
 assert.ok(!JSON.stringify(catalog).includes('undefined'))
})

test('Les deux parcours se terminent avec le stock initial et la simulation normale',()=>{
 let s=starter()
 for(const electric of [false,true]){
  const steps=new Set()
  for(let turn=0;turn<35;turn++){
   const g=compile(s)
   for(let j=0;j<90;j++)tick(s,g,1/30)
   const l=lesson(s,{},electric)
   steps.add(l.step)
   if(l.step===(electric?4:7))break
   const id=l.target
   if(l.highlight==='power'||l.action?.startsWith('wake:'))s=edit(s,{kind:'toggle',id})
   if(l.type)s=edit(s,{kind:'place',id,type:l.type})
   if(l.from!=null)s=edit(s,{kind:'link',id:l.from,to:id,type:l.action.split(',')[2]})
   if(l.action==='job:0')assert.ok(deliver(s,0))
  }
  assert.equal(steps.size,electric?4:7)
 }
 assert.ok(s.done[0]&&s.gross[3])
 assert.equal(s.nodes[31].watts,6)
})
test('Le parcours tient compte des modifications du joueur',()=>{
 let s=edit(starter(),{kind:'toggle',id:15})
 const g=compile(s)
 for(let j=0;j<300;j++)tick(s,g,1/30)
 s=edit(s,{kind:'place',id:23,type:'furnace'})
 tick(s,compile(s),.1)
 assert.equal(lesson(s,{}).action,'trace:16,23,shaft')
 s=edit(s,{kind:'remove',id:23})
 assert.equal(lesson(s,{}).action,'teach:furnace')
})
