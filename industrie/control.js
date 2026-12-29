import {storage} from './districts.js'
import {parts,label,orders} from './parts.js'
import {materials} from './economy.js'

export const programmable=s=>s.done[0]||s.gross[3]>0
const sensors=['Charge batterie (%)',...materials,'Surcharge (0 ou 1)','Commande prête (0 ou 1)','Étape du séquenceur','Secondes dans l’étape']
export const targets=s=>Object.keys(s.nodes).filter(i=>{
 const n=s.nodes[i],p=parts[n.type]
 return p.load||p.source||p.watts||['relay','clutch','auto'].includes(n.type)
})
export function sense(s){
 const all=Object.values(s.nodes),b=all.filter(n=>n.type==='battery')
 const pct=b.length?100*b.reduce((sum,n)=>sum+n.charge,0)/(b.length*(storage(s))):0
 return [pct,...s.bins,+all.some(n=>n.over),+s.goods.some((v,i)=>!s.earned[i]&&v>=orders[s.tier][i][1]),s.phase||0,s.clock||0]
}
const matches=([index,op,threshold],values)=>index<0||(op==='lt'?values[index]<threshold:op==='eq'?Math.floor(values[index])===threshold:values[index]>=threshold)
export function control(s,dt,deliver){
 if(!s.rules?.length||s.manual)return false
 s.clock=(s.clock||0)+dt
 s.scan=(s.scan||0)+dt
 if(s.scan<.25)return false
 const elapsed=s.scan;s.scan=0
 const values=sense(s)
 let rebuild=false,phase=s.phase||0
 for(const rule of s.rules){
  const {when,and,delay,target,on}=rule
  if(!matches(when,values)||!matches(and,values)){
   rule.elapsed=0;rule.active=false;continue
  }
  rule.elapsed=(rule.elapsed||0)+elapsed
  rule.active=rule.elapsed>=delay
  if(!rule.active)continue
  if(target==='send'){for(let i=0;i<3;i++)deliver(s,i)}
  else if(target==='step')phase=+on
  else{
   const n=s.nodes[target]
   if(!n||n.type!==rule.type||n.on===on)continue
   n.on=on
   if(['clutch','relay'].includes(n.type))rebuild=true
  }
 }
 if(phase!==(s.phase||0)){s.phase=phase;s.clock=0}
 return rebuild
}
const select=(id,options)=>'<select aria-label="'+id+'" id="'+id+'">'+options.map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select>'
const number=(id,n)=>'<input type="number" id="'+id+'" aria-label="'+id+'" min="0" max="99999" value="'+n+'">'
function clause(id,optional){
 const choices=sensors.map((name,i)=>[i,name])
 if(optional)choices.unshift([-1,'Sans condition'])
 return '<div class="logic">'+select(id,choices)+select(id+'op',[['lt','<'],['ge','≥'],['eq','=']])+number(id+'n',optional?0:30)+'</div>'
}
export function controlsPanel(s,btn){
 if(!programmable(s))return '<p>Fabrique un module ou restaure le pont pour obtenir les commandes programmables.</p>'
 const actions=targets(s).flatMap(i=>['Activer','Couper'].map((v,j)=>[i+'.'+(1-j),v+' · '+label(i)+' '+parts[s.nodes[i].type].name]))
 actions.push(['send.1','Livrer les chantiers prêts'],...[0,1,2,3].map(i=>['step.'+i,'Passer à l’étape '+i]))
 const describe=([k,op,n])=>sensors[k]+({lt:' < ',ge:' ≥ ',eq:' = '})[op]+n
 return '<p>Les capteurs lisent cet établi et le stock commun. La dernière règle active sur une pièce l’emporte. Étape '+(s.phase||0)+'.</p>'+
 btn('manual',s.manual?'Relancer les règles':'Suspendre les règles')+
 (s.rules||[]).map((r,i)=>{
  const which=actions.find(([k])=>k===r.target+'.'+Number(r.on))
  return btn('dropRule:'+i,'<span>'+(r.active&&!s.manual?'● ':'')+describe(r.when)+(r.and[0]<0?'':' et '+describe(r.and))+'<em>Après '+r.delay+' s → '+(which?.[1]||'Cible retirée')+'</em></span> ×')
 }).join('')+
 '<h3>Si</h3>'+clause('capteur')+'<h3>Et</h3>'+clause('condition',true)+'<h3>Alors</h3>'+select('action',actions)+'<div class="row">Condition tenue pendant (s) '+number('délai',0)+'</div>'+btn('rule','Ajouter la règle','brass')+
 '<p>Les règles actives permettent de continuer hors connexion pendant 30 minutes. Le calcul conserve les coûts, les limites et les arrêts.</p>'
}
export function readRule(s){
 const value=id=>document.getElementById(id).value
 const number=id=>Math.max(0,Math.min(99999,Number(value(id))||0))
 const condition=id=>[+value(id),value(id+'op'),number(id+'n')]
 const [target,on]=value('action').split('.')
 return {when:condition('capteur'),and:condition('condition'),delay:number('délai'),target,on:target==='step'?+on:!!+on,type:s.nodes[target]?.type}
}
