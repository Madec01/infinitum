import {pairs,power,transmission,efficiency} from './factory.js'
const format=(n,d=1)=>n.toLocaleString('fr-FR',{maximumFractionDigits:d})
const title=['Force','Traction','Direct','Rapide','Sprint']
function wheel(n,x,reverse){
 const r=n*2,points=[]
 for(let i=0;i<n;i++)for(const [offset,h] of [[-.5,-4],[-.32,-4],[-.16,3.7],[.16,3.7],[.32,-4],[.5,-4]]){
  const a=2*Math.PI*(i+offset)/n
  points.push([(r+h)*Math.cos(a),(r+h)*Math.sin(a)].map(t=>t.toFixed(2)).join(','))
 }
 const spokes=Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+')" d="M0 0H'+(r-8)+'"/>').join('')
 const colour=reverse?'#96c9bd':'#d7a564'
 return '<g transform="translate('+x+' 86) rotate('+(reverse?180/n:0)+')"><g id="'+(reverse?'driven':'driver')+'">'+
 '<polygon points="'+points.join(' ')+'" fill="'+colour+'"/><circle r="'+(r-10)+'" fill="#121918"/><g stroke="'+colour+'" stroke-width="6">'+spokes+'</g><circle r="16" fill="'+colour+'"/><circle r="10" fill="#252522"/><circle cx="'+(r-7)+'" r="3" fill="white"/></g></g>'
}
export function panel(p,ratio){
 const {input,output}=transmission(ratio)
 return '<div class="gearbox" data-ratio="'+ratio+'">'+
 '<div class="row"><strong>Moteur · '+input+' dents</strong><em>Sortie · '+output+' dents</em></div>'+
 '<svg viewBox="0 0 300 172" aria-hidden="true">'+wheel(input,90,false)+wheel(output,210,true)+'</svg>'+
 '<div class="row" id="shafts"></div></div>'+
 '<div class="ratios">'+pairs.map(({input,output,ratio:r},i)=>'<button data-act="try:'+r+'" aria-pressed="'+(ratio===r)+'">'+title[i]+'<small>'+input+' / '+output+'</small></button>').join('')+'</div>'+
 '<div id="estimate" class="card"></div>'+
 (p.ratio===ratio?'<button data-act="close">Rapport actuel · Fermer</button>':'<div class="row"><button data-act="close">Annuler</button><button class="primary" data-act="ratio:'+ratio+'">Appliquer</button></div>')+
 '<p>La roue de gauche entraîne celle de droite. Plus elle est petite, plus la sortie gagne en couple. Rendement de la paire · '+format(efficiency*100)+' %.</p>'
}
export function preview(s,p,reduced){
 const panel=document.querySelector('.gearbox')
 if(!panel)return
 const ratio=Number(panel.dataset.ratio),a=power(s,{...p,ratio}),before=power(s,p)
 const field=(k,v)=>'<div class="row"><small>'+k+'</small><b>'+v+'</b></div>'
 const delta=format(before.rpm)+' → '+format(a.rpm)+' tr/min'
 const stats=field('Vitesse de sortie',delta)+field('Couple nominal',format(a.ratedTorque,0)+' N·m · × '+format(a.torqueGain,2))+
 field('Demande / moteur',format(a.demand)+' / '+a.supply+' kW')+
 field('Puissance transmise',format(a.outputKW)+' kW')+
 (p.off?'<small>Moteur débrayé</small>':a.load>1?'<b class="bad">Surcharge · '+format(100*a.load,0)+' % du moteur</b>':'<em>'+format((1-a.load)*100,0)+' % de puissance en réserve</em>')
 const estimate=document.querySelector('#estimate')
 if(estimate.dataset.value!==stats){estimate.innerHTML=stats;estimate.dataset.value=stats}
 document.querySelector('#shafts').innerHTML='<strong>'+format(a.inputRpm)+' tr/min</strong><em>'+format(a.rpm)+' tr/min</em>'
 for(const [id,speed] of [['driver',a.inputRpm],['driven',-a.rpm]]){
  const el=document.getElementById(id)
  if(!el.motion)el.motion=el.animate([{transform:'rotate(0turn)'},{transform:'rotate('+ (speed<0?-1:1) +'turn)'}],{duration:60000,iterations:Infinity})
  el.motion.playbackRate=reduced?0:Math.abs(speed)
 }
}
