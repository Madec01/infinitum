import test from 'node:test'
import assert from 'node:assert/strict'
import {starter,empty,compile,tick,edit,deliver} from './atelier.js'
import {decode} from './atelier-save.js'
import {node} from './parts.js'
const near=(x,y)=>assert.ok(Math.abs(x-y)<.05,x+' ≠ '+y)
const put=(s,map)=>{for(const [i,t] of Object.entries(map))s.nodes[i]=node(t)}
const link=(s,a,b,type='shaft')=>s.edges.push({a,b,type})
const run=(s,t=6)=>{
 const g=compile(s)
 let r
 for(let i=0;i<30*t;i++)r=tick(s,g,1/30)
 return r
}
const light=()=>{const s=starter();s.nodes[15].on=true;link(s,11,12,'wire');return s}
test('Stepped gear train, signed rotation, torque, tooth phase and disassembly',()=>{
 let s=starter();s.nodes[15].on=true;run(s)
 near(s.nodes[18].rpm,-60);near(s.nodes[16].rpm,30)
 assert.ok(s.nodes[18].torque<s.nodes[16].torque)
 near(Math.abs((40*s.nodes[16].turn+20*s.nodes[17].turn)%1),.5)
 s=edit(s,{kind:'remove',id:17});run(s)
 assert.equal(s.nodes[18].rpm,0);assert.equal(s.nodes[18].watts,0)
})
test('Branches slow down on overload. Opening a clutch releases the load',()=>{
 const s=light();put(s,{14:'pump',22:'clutch',23:'press'})
 link(s,15,14);link(s,14,22,'belt');link(s,22,23)
 // Belt approaching the clutch must respect its two ports.
 assert.throws(()=>compile(s),/aligner/)
 s.edges.pop();s.edges.pop()
 delete s.nodes[22];delete s.nodes[23]
 put(s,{8:'clutch',1:'press'});s.nodes[8].dir=1
 link(s,15,8);link(s,8,1)
 const r=run(s);assert.ok(r.overload);near(r.power,42)
 assert.ok(s.nodes[1].blocked)
 s.nodes[8].on=false;run(s)
 near(s.nodes[1].rpm,0);assert.equal(s.nodes[1].driven,false)
})
test('Collision, mechanical loops, opposed sources, crossed paths and obstructions',()=>{
 const s=starter()
 assert.throws(()=>edit(s,{kind:'place',id:9,type:'g36'}),/collision/)
 assert.throws(()=>edit(s,{kind:'link',id:15,to:17,type:'belt'}),/bloqué/)
 const t=empty();put(t,{0:'engine',1:'g20',7:'pump',8:'dynamo'})
 link(t,0,1);link(t,1,8);link(t,8,7);link(t,7,0)
 assert.throws(()=>compile(t),/Boucle/)
 t.edges=[];link(t,0,8,'belt');link(t,1,7,'chain')
 assert.throws(()=>compile(t),/croisent/)
 t.edges=[];t.done[2]=true;t.nodes[1]=node('engine');link(t,0,1)
 assert.throws(()=>compile(t),/moteurs/)
})
test('Switch isolation, priorities, energy balance and stored power',()=>{
 const s=empty();put(s,{0:'battery',1:'relay',2:'lamp',3:'winch'})
 link(s,0,1,'wire');link(s,1,2,'wire');link(s,1,3,'wire')
 s.nodes[0].charge=100;s.nodes[3].priority=true
 run(s,2);near(s.nodes[0].charge,72);near(s.nodes[2].watts,0)
 s.nodes[1].on=false;run(s,2);near(s.nodes[0].charge,72)
 s.nodes[1].on=true;s.nodes[3].priority=false
 run(s,2);near(s.nodes[0].charge,60);near(s.nodes[2].watts,6)
})
test('Flywheel, inverter, chain and saved custom graph',()=>{
 const s=empty();put(s,{0:'engine',1:'reverse',3:'wheel',4:'dynamo'})
 link(s,0,1);link(s,1,3,'chain');link(s,3,4)
 s.nodes[0].on=true;run(s,10);near(s.nodes[4].rpm,-30)
 const copy=decode(JSON.stringify(s));assert.deepEqual(copy,s)
 copy.nodes[0].on=false;run(copy,1);assert.ok(copy.nodes[4].rpm < -10)
})
test('A · one reconfigurable motor and a charged battery',()=>{
 const s=light();run(s,22)
 assert.ok(deliver(s,2))
 s.edges=s.edges.filter(e=>e.a!==15)
 put(s,{22:'pump'});link(s,15,22);s.nodes[15].speed=45
 run(s,15);assert.ok(deliver(s,1));assert.ok(s.nodes[11].charge<150)
 delete s.nodes[22];put(s,{22:'press'});s.nodes[15].speed=30
 run(s,16);assert.ok(deliver(s,0))
 assert.ok(s.earned.every(Boolean))
})
test('B · simultaneous power split then independent second motor',()=>{
 const s=light();put(s,{24:'pump'});link(s,17,24)
 const r=run(s,24);assert.ok(r.overload&&r.pumping)
 assert.ok(deliver(s,2));assert.ok(deliver(s,1))
 put(s,{28:'engine',29:'press'});link(s,28,29);s.nodes[28].on=true
 run(s,16);assert.ok(deliver(s,0))
})
test('C · press first, turbine plus electric grid without storage',()=>{
 const s=empty();put(s,{0:'engine',1:'press'});link(s,0,1)
 s.nodes[0].on=true;run(s,16);assert.ok(deliver(s,0))
 put(s,{14:'turbine',15:'pump',2:'dynamo',3:'lamp'})
 s.nodes[14].on=true;link(s,14,15);link(s,1,2);link(s,2,3,'wire')
 run(s,24);assert.ok(deliver(s,1));assert.ok(deliver(s,2))
})
test('All nine deliveries and a 15 minute autonomous run of the complete workshop',()=>{
 let s=light()
 put(s,{24:'pump'});link(s,17,24)
 run(s,26)
 assert.ok(deliver(s,2));assert.ok(deliver(s,1))
 put(s,{28:'engine',29:'press'});link(s,28,29);s.nodes[28].on=true
 run(s,25);assert.ok(deliver(s,0))
 s=edit(s,{kind:'boost'});assert.equal(s.upgrade,1)
 // A turbine takes the pump. The turbine and battery can now be isolated independently.
 s.edges=s.edges.filter(e=>e.b!==24)
 put(s,{25:'turbine',13:'auto',5:'winch'});s.nodes[25].on=true
 link(s,25,24);link(s,13,12,'wire');link(s,5,11,'wire')
 s=edit(s,{kind:'next'});run(s,50)
 assert.ok(s.earned.every(Boolean))
 s=edit(s,{kind:'next'})
 run(s,45)
 assert.ok(!s.earned[2],'The station still needs storage during power cuts')
 put(s,{4:'battery',6:'battery'})
 link(s,4,5,'wire');link(s,5,6,'wire')
 const before=s.consumed
 run(s,900)
 assert.equal(s.history.length,9)
 assert.ok(s.consumed-before>16000)
 assert.ok(s.nodes[11].charge>=0&&s.nodes[11].charge<=200)
 near(s.generated,s.wasted+s.consumed+s.nodes[11].charge+s.nodes[4].charge+s.nodes[6].charge)
 assert.ok(Number.isFinite(s.energy)&&s.parcels.length<5)
 assert.deepEqual(decode(JSON.stringify(s)),s)
})
test('Motion only yields inventory once each attachment reaches the end of the belt',()=>{
 const s=empty();put(s,{0:'engine',1:'press'});s.nodes[0].on=true;link(s,0,1)
 run(s,2.6)
 assert.equal(s.stock,0);assert.equal(s.parcels.length,1)
 run(s,1.3);assert.equal(s.stock,1)
})
test('Placing, moving, rotating and replacing pieces preserve the previous snapshot',()=>{
 let s=edit(empty(),{kind:'place',type:'engine',id:0})
 s=edit(s,{kind:'place',type:'clutch',id:1})
 s=edit(s,{kind:'link',type:'shaft',id:0,to:1})
 assert.throws(()=>edit(s,{kind:'rotate',id:1}))
 const moved=edit(s,{kind:'move',id:1,to:2,dir:1})
 assert.equal(s.edges.length,1);assert.equal(moved.edges.length,0)
 const swapped=edit(moved,{kind:'place',id:2,type:'wheel',replace:true})
 assert.equal(swapped.nodes[2].type,'wheel');assert.equal(moved.nodes[2].type,'clutch')
})
