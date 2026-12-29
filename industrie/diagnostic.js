import {parts,label} from './parts.js'
import {compile,tick} from './atelier.js'
import {recipe,materials} from './economy.js'

export const layers=['Calques','Arbres','Courant','Matière']
export function forecast(s){
 const v=structuredClone(s),g=compile(v)
 let r
 for(let k=0;k<20;k++)r=tick(v,g,.15)
 return {nodes:v.nodes,r}
}
export function delta(a,b,id){
 const ids=Object.keys(b.nodes)
 const value=n=>Math.abs(n?.rpm||0)
 const change=i=>Math.abs(value(a.nodes[i])-value(b.nodes[i]))+Math.abs((b.nodes[i]?.rate||0)-(a.nodes[i]?.rate||0))
 const focus=ids.filter(i=>recipe[b.nodes[i].type]&&change(i)>.1).sort((i,j)=>change(j)-change(i))[0]??id??ids.find(i=>change(i)>.1)??ids[0]
 const before=a.nodes[focus],after=b.nodes[focus]
 const pair=(x,y)=>Math.round(x||0)+'→'+Math.round(y||0)
 return (after?label(+focus)+' · '+pair(value(before),value(after))+' tr/min · '+pair(before?.torque,after.torque)+' N·m'+(recipe[after.type]?' · '+pair(before?.rate,after.rate)+' '+materials[recipe[after.type][0]].toLowerCase()+'/min':'')+' · ':'')+pair(a.r.power,b.r.power)+' W'+(b.r.overload?' · surcharge':'')+(after?.fault?' · '+after.fault:'')
}
export function paint(c,s,g,ui,project,t,u){
 const {layer,selected}=ui
 const focus=new Set()
 if(selected!=null){
  focus.add(selected)
  for(const i of focus)for(const e of g.edges){
   if(e.type==='wire'&&!e.flow||[e.a,e.b].some(k=>s.nodes[k].type==='clutch'&&!s.nodes[k].on))continue
   if(i===e.a||i===e.b)focus.add(i===e.a?e.b:e.a)
  }
 }
 c.save()
 function trail(a,b,color,active){
  const [x,y]=project(a,12),[xx,yy]=project(b,12)
  c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()
  if(active){
   const f=t%1
   c.save();c.translate(x+(xx-x)*f,y+(yy-y)*f);c.rotate(Math.atan2(yy-y,xx-x))
   c.strokeStyle='#fff5d5';c.beginPath();c.moveTo(-4,-4);c.lineTo(1,0);c.lineTo(-4,4);c.stroke();c.restore()
  }
 }
 if(layer===1||!layer&&focus.size)for(const tree of g.trees)for(const v of tree){
  if(v.parent==null||!layer&&!focus.has(v.id))continue
  const n=s.nodes[v.id]
  trail(v.parent,v.id,n.over||n.blocked?'#ff7850':'#ffbf57a0',n.rpm)
 }
 if(layer===2)for(const e of g.edges)if(e.type==='wire')trail(e.flow<0?e.b:e.a,e.flow<0?e.a:e.b,e.flow?'#66eefc':'#bb8982',e.flow)
 if(layer===3)for(const i of g.ids){
  const product=recipe[s.nodes[i].type]?.[0]
  if(!product)continue
  const sources=g.ids.filter(j=>recipe[s.nodes[j].type]?.[0]===product-1)
  if(sources.length)trail(sources[0],i,'#73f2b088',s.nodes[i].rate)
 }
 for(const i of g.ids){
  const n=s.nodes[i],p=parts[n.type],[x,y]=project(i,10)
  if(focus.has(i)&&i!==selected){
   c.beginPath();c.arc(x,y,Math.max(11,21*u),0,2*Math.PI);c.strokeStyle='#8de8d6';c.lineWidth=1.5;c.stroke()
  }
  let text='',color='#ffcc75',warn=false
  if(layer===1&&!p.only){
   text=(n.rpm<0?'↶':'↷')+Math.round(Math.abs(n.rpm))
   warn=n.over||n.blocked||!n.driven
  }else if(layer===2&&p.electric){
   text=(n.priority?'★':'')+(n.type==='battery'?Math.floor(n.charge)+'J':n.type==='relay'||n.type==='auto'?(n.on?'ON':'OFF'):(n.type==='dynamo'?'+':'−')+Math.round(n.watts)+'W')
   color='#8eeaff';warn=!!n.fault
  }else if(layer===3&&recipe[n.type]){
   text=n.fault?(n.fault.includes('plein')?'Plein':n.fault.includes('Manque')?'Vide':n.fault.includes('Seuil')?'Seuil':'Arrêt'):Math.round(n.rate)+(u<.82?'':'/m')
   color='#93ffbf';warn=!!n.fault
  }
  if(!text)continue
  c.textAlign='center';c.font=u<.6?'bold 10px system-ui':'bold 11px system-ui'
  const w=c.measureText(text).width+6
  c.fillStyle='#061116ed';c.fillRect(x-w/2,y+4,w,16)
  c.fillStyle=warn?'#ff9271':color;c.fillText(text,x,y+16)
 }
 c.restore()
}
