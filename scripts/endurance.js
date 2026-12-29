import assert from 'node:assert/strict'
import {starter,edit,compile,tick,deliver} from '../industrie/atelier.js'
import {limit} from '../industrie/economy.js'
import {decode} from '../industrie/atelier-save.js'
import {readyDistrict} from '../industrie/city.js'
import {sites} from '../industrie/areas.js'

for(const layout of ['série','branches','roues']){
 let s=starter(),g,firstPiece,firstModule,firstDelivery,firstKm
 const act=cmd=>{s=edit(s,cmd);g=compile(s)}
 const add=(id,type,from,link='shaft')=>{
  act({kind:'place',id,type})
  if(from!=null)act({kind:'link',type:link,id:from,to:id})
 }
 if(layout==='roues'){
  add(17,'g30',16);add(18,'g30');add(19,'furnace',18);add(20,'press',19);add(27,'assembly',20)
  act({kind:'valve',id:15,speed:20})
 }else{
  add(17,'furnace',16)
  if(layout==='branches'){add(8,'press',15);add(22,'assembly',15)}
  else{add(18,'press',17);add(19,'assembly',18)}
 }
 act({kind:'toggle',id:15})
 act({kind:'reserve',id:2,qty:18})
 function verify(){
  for(let i=0;i<4;i++){
   assert.equal(s.bins[i],starter().bins[i]+s.gross[i]-s.inputs[i]-s.spent[i])
   assert(s.bins[i]>=0&&s.bins[i]<=limit(s,i))
  }
  assert(s.consumed+s.wasted<=s.generated+1e-4)
  for(const a of sites(s))for(const n of Object.values(a.nodes))assert(Number.isFinite(n.rpm))
 }
 for(let second=1;second<=10800;second++){
  for(let i=0;i<5;i++)tick(s,g,.2)
  if(s.gross[2])firstPiece??=second
  if(s.gross[3])firstModule??=second
  if(!s.done[0]&&deliver(s,0))firstDelivery=second
  if(s.done[0]&&!s.levels.motor&&s.bins[2]>=4)act({kind:'upgrade',type:'motor'})
  if(!s.nodes[1]&&s.bins[3]>=3){
   add(1,'engine');add(2,'pump',1);add(3,'dynamo',2);add(4,'lamp',3,'wire')
   act({kind:'valve',id:1,speed:45});act({kind:'toggle',id:1})
   act({kind:'rule',rule:{when:[6,'ge',1],and:[-1,'lt',0],target:'send',on:true,delay:0}})
  }
  if(!s.levels.warehouse&&s.nodes[1]&&s.bins[3]>=3){
   act({kind:'upgrade',type:'warehouse'})
   act({kind:'reserve',id:2,qty:90})
   act({kind:'reserve',id:1,qty:60})
  }
  for(const id of [0,1,2,3,5])if(readyDistrict(s,id))act({kind:'restore',id})
  if(s.city.filter(Boolean).length===5&&s.route==null){
   act({kind:'reserve',id:1,qty:0});act({kind:'reserve',id:2,qty:6})
   act({kind:'route',id:1})
  }
  if(s.km?.[1])firstKm??=second
  if(second%600===0){
   verify()
   s=decode(JSON.stringify(s));g=compile(s)
  }
 }
 verify()
 console.log({layout,firstPiece,firstDelivery,firstModule,firstKm,goals:s.done,districts:s.city.filter(Boolean).length,km:s.km,gross:s.gross,bins:s.bins,spent:s.spent,inputs:s.inputs})
 assert(s.done.every(Boolean)&&s.km?.[1]>100&&firstModule<60)
}
