import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pairs,efficiency,fresh,advance,transact,showcase,power,pole,can,sites,projectCost} from './factory.js'

test('Premier contact à 2 s puis un tour toutes les 4 s',()=>{
 const s=fresh()
 advance(s,1999);assert.equal(s.stock.ingot,0)
 advance(s,1);assert.equal(s.stock.ingot,2)
 advance(s,4000);assert.equal(s.stock.ingot,4)
 assert(transact(s,0,'speed'))
 assert(power(s,s.poles[0]).rpm>15)
})
test('Surcharge locale, embrayage, démontage, turbo et inertie',()=>{
 const s=fresh(),p=s.poles[0];s.poles.push(pole('cable',1))
 s.stock.ingot=12;assert(transact(s,0,'part','press',0))
 assert(power(s,p).rpm<15);assert.equal(power(s,s.poles[1]).rpm,15)
 assert(transact(s,0,'toggle',null,0));assert.equal(power(s,p).rpm,15)
 transact(s,0,'remove',null,0);assert.equal(s.stock.ingot,12)
 assert(!transact(s,0,'remove',null,0))
 assert(transact(s,0,'boost'));assert(!transact(s,0,'boost'))
 advance(s,8000);assert.equal(p.boost,0)
 advance(s,40000);assert.equal(p.charge,100)
})
test('Presse du haut à trois quarts de tour, matière conservée',()=>{
 const s=fresh(),p=s.poles[0];p.motor=2;s.stock.ingot=13
 transact(s,0,'part','press',0)
 advance(s,999);assert.equal(s.stock.plate,0)
 advance(s,1);assert.equal(s.stock.plate,1);assert.equal(s.stock.ingot,0)
 advance(s,4000);assert.equal(s.stock.plate,2);assert.equal(s.stock.ingot,1)
})
test('Les convoyeurs ne créditent jamais deux fois les mêmes fils',()=>{
 const s=fresh();s.poles.push(pole('cable',1))
 advance(s,5900);assert.equal(s.stock.wire,0)
 advance(s,100);assert.equal(s.stock.wire,1)
 advance(s,50000)
 const p=s.poles[1];assert.equal(p.total,s.stock.wire+p.buffer+p.transit)
})
test('Une seule simulation après compression. Même bilan à 30, 60 Hz et en avance rapide',()=>{
 const s=showcase();assert(transact(s,0,'pole','cosmos',5))
 assert(!transact(s,0,'pole','cosmos',6))
 const t=structuredClone(s)
 advance(s,120000)
 assert(s.stock.star>t.stock.star)
 for(const hz of [30,60]){
  const x=structuredClone(t)
  for(let i=1;i<=120*hz;i++)advance(x,Math.round(i*1000/hz)-Math.round((i-1)*1000/hz))
  assert.deepEqual(x,s)
 }
})
test('Partie normale jusqu’au dernier chantier avec pilotage des moteurs',()=>{
 const s=fresh()
 const wait=c=>{
  for(let i=0;!can(s,c)&&i<360;i++)advance(s,10000)
  assert(can(s,c),JSON.stringify({c,stocks:s.stock}))
 }
 function buy(...args){
  for(let i=0;i<360;i++){if(transact(s,...args))return;advance(s,10000)}
  assert.fail(JSON.stringify({args,stocks:s.stock}))
 }
 buy(0,'speed');buy(0,'part','press',0);buy(0,'motor')
 buy(0,'slots');buy(0,'slots');buy(0,'motor')
 buy(0,'speed');buy(0,'speed');buy(0,'speed');buy(0,'motor')
 for(const [i,id] of ['cable','grove','hydro','lab'].entries()){
  wait(sites[id][4]);buy(0,'pole',id,i+1)
  if(i===0){buy(1,'slots');buy(1,'slots');buy(1,'motor');buy(1,'speed')}
  if(i===2){buy(3,'slots');buy(3,'slots')}
 }
 buy(0,'part','spin',2);buy(0,'motor')
 for(let i=0;i<12;i++){wait(projectCost(s));buy(0,'build')}
 buy(0,'pole','cosmos',5)
 buy(5,'slots');buy(5,'slots')
 for(let i=0;i<8;i++){wait(projectCost(s));buy(0,'build')}
 assert.equal(s.projects,5)
 console.log('Durée simulée',s.tick/600,'minutes')
 advance(s,86400000)
 assert(Object.values(s.stock).every(v=>Number.isSafeInteger(v)&&v>=0))
})
test('Le turbo temporel compte chaque secteur au-delà de dix contacts par seconde',()=>{
 const s=fresh(),p=s.poles[0]
 Object.assign(p,{drive:'time',speed:12,motor:12,slots:4,ratio:1.5,boost:80})
 const rpm=power(s,p).rpm
 assert(rpm>150)
 advance(s,1000)
 assert.equal(s.stock.ingot,2*Math.floor(Math.round(rpm*1000000/600)*10/250000))
})
test('Les réserves laissent passer les livraisons du chantier orbital',()=>{
 const s=showcase()
 assert(transact(s,0,'pole','cosmos',6))
 s.stock.bot=15;s.poles.find(p=>p.id==='lab').off=true
 advance(s,5000);assert.equal(s.stock.bot,15)
 transact(s,0,'reserve')
 advance(s,5000);assert(s.stock.bot<15)
})
test('Fichiers Blender et animations glTF du moteur et de la transmission',async()=>{
 const {readFileSync}=await import('node:fs')
 for(const name of ['gear','deck','engine','foundry','shops','airship']){
  for(const suffix of ['','-low']){
   const file=readFileSync('models/'+name+suffix+'.glb')
   assert.equal(file.subarray(0,4).toString(),'glTF')
   const gltf=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
   assert(gltf.meshes.length>0)
   if(name!=='deck')assert(gltf.animations.some(clip=>clip.channels.length>0))
   if(name==='gear')assert(gltf.nodes.some(n=>n.name==='Rotor'))
  }
 }
})

test('Pignons · couple, charge et vitesse respectent le rapport de dents',()=>{
 const s=fresh(),p=s.poles[0]
 p.motor=4
 const baseline=power(s,p)
 for(const {input,output,ratio} of pairs){
  assert.equal(input+output,60)
  assert(transact(s,0,'ratio',ratio))
  const a=power(s,p)
  assert.equal(a.inputRpm,15)
  assert.equal(a.rpm,15*input/output)
  assert(Math.abs(a.ratedTorque*ratio-baseline.ratedTorque)<1e-8)
  assert(Math.abs(a.outputKW-a.demand*efficiency)<1e-8)
  assert(a.outputKW<=a.supply*efficiency)
 }
 assert(!transact(s,0,'ratio',3))
})
test('Pignons · la surcharge freine le moteur et la réduction rétablit sa cadence',()=>{
 const s=fresh(),p=s.poles[0]
 transact(s,0,'ratio',2)
 const a=power(s,p)
 assert(a.load>1&&a.inputRpm<15&&a.rpm<30&&a.outputKW<=a.supply*efficiency)
 transact(s,0,'ratio',.5)
 assert.equal(power(s,p).rpm,7.5)
 assert.equal(power(s,p).inputRpm,15)
})
test('Pignons · aucun contact gratuit au changement, sauvegarde compatible',()=>{
 const s=fresh(),p=s.poles[0]
 delete p.turns
 advance(s,1000)
 const phase=p.phase
 transact(s,0,'ratio',.5)
 assert.equal(p.phase,phase)
 advance(s,1999);assert.equal(s.stock.ingot,0)
 advance(s,1);assert.equal(s.stock.ingot,2)
 const saved=JSON.parse(JSON.stringify(s))
 advance(s,56000);advance(saved,56000)
 assert.deepEqual(saved,s)
 assert.equal(s.stock.ingot,16)
 assert.equal(p.turns,2)
})
