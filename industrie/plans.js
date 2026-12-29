import {x,y,cols,rows,node} from './parts.js'

// Plans contain design information only. No charge, inventory, progress or wear.
export function plan(s,ids=Object.keys(s.nodes).map(Number)){
 if(!ids.length)throw Error('Place une machine avant de créer un plan.')
 const left=Math.min(...ids.map(x)),top=Math.min(...ids.map(y))
 const cells=ids.map(i=>{
  const {type,dir,on,speed,priority,plane,ratio}=s.nodes[i]
  return {x:x(i)-left,y:y(i)-top,type,dir,on,speed,priority,plane,ratio}
 })
 const edges=s.edges.filter(e=>ids.includes(e.a)&&ids.includes(e.b)).map(e=>({a:ids.indexOf(e.a),b:ids.indexOf(e.b),type:e.type}))
 const rules=(s.rules||[]).filter(r=>ids.includes(+r.target)).map(({target,when,and,delay,on,type})=>({target:ids.indexOf(+target),when,and,delay,on,type}))
 return {cells,edges,rules}
}
export function stamp(s,p,id){
 const ids=p.cells.map(c=>{
  const a=x(id)+c.x,b=y(id)+c.y
  if(a>=cols||b>=rows)throw Error('Le plan dépasse le bord de l’établi.')
  const i=a+cols*b
  if(s.nodes[i])throw Error('Un socle du plan est déjà occupé.')
  const {type,dir,on,speed,priority,plane,ratio}=c
  s.nodes[i]={...node(type),dir,on,speed,priority,plane}
  if(ratio!=null)s.nodes[i].ratio=ratio
  return i
 })
 for(const e of p.edges)s.edges.push({a:ids[e.a],b:ids[e.b],type:e.type})
 s.rules??=[]
 if(s.rules.length+(p.rules?.length||0)>32)throw Error('32 règles par établi')
 for(const r of p.rules||[])s.rules.push({...r,target:String(ids[r.target])})
 return ids
}

const prefix='infinitum-plan-'
export function fetchPlan(i){
 return JSON.parse(localStorage.getItem(prefix+i)||'null')
}
export function archivePlan(i,s){localStorage.setItem(prefix+i,JSON.stringify(plan(s)))}
