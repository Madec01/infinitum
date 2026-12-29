import {stats,status,lines,available,destinations,connect} from './story.js'

const terminals=[
 ['Dynamo +','Batterie +'],['Dynamo −','Batterie −'],
 ['Batterie +','Inter entrée'],['Inter sortie','Lampe +'],['Batterie −','Lampe −'],
 ['Départ +','Poste +'],['Départ −','Poste −']
]
let start='',note=''
export function resetBoard(){start=note=''}
export function selectPin(s,id){
 const cable=s.wires.find(l=>l.includes(id))
 note=''
 if(cable){
  s.wires=s.wires.filter(l=>l!==cable)
  note='Câble retiré. Touche deux bornes pour le remettre.'
  start=''
 }else if(!start)start=id
 else{
  if(start!==id&&!connect(s,start,id))note='Connexion refusée. Vérifie le signe et la destination.'
  start=''
 }
}
export function readout(s){
 const p=stats(s)
 return '<span>Charge <b>'+p.watts.toFixed(1).replace('.',',')+' W</b></span><span>Réserve <b>'+Math.floor(s.charge)+' J</b></span>'+
 (s.step>=8?'<span>Lampe <b>'+(p.lit?'2 W':'éteinte')+'</b></span>':'')
}
export function board(s){
 const p=stats(s)
 const goal=status(s)
 const sending=s.step>=21&&s.step<=23&&!goal.hint&&!goal.ready&&s.charge>0
 const block=(first,last,label)=>{
  const rows=lines.slice(first,last).map((link,index)=>{
   const wired=s.wires.includes(link)
   const flowing=first===0?p.watts>0:first===2?p.lit:sending
   const pin=k=>'<button aria-pressed="'+(start===link[k])+'" class="pin" data-do="pin-'+link[k]+'">'+terminals[first+index][k]+'</button>'
   return '<div class="cable '+(['23','89','cd'].includes(link)?'return':'')+' '+(wired?'wired ':'')+(flowing?'live':'')+'">'+
    pin(0)+'<svg viewBox="0 0 100 32" preserveAspectRatio="none"><path d="M0 10 Q50 39 100 10"/><path d="M0 10 Q50 39 100 10"/></svg>'+pin(1)+'</div>'
  }).join('')
  return '<section class="circuit"><small>'+label+'</small>'+rows+'</section>'
 }
 let help='Touche une borne puis sa destination. Relie le + au + et le − au −. Retouche un câble à sa borne pour le retirer.'
 if(start)help='Borne sélectionnée. Touche la borne correspondante à l’autre bout du câble.'
 else if(p.charging&&s.step>=8&&!p.lighting)help='Du + de la batterie à l’entrée de l’interrupteur, puis de sa sortie au + de la lampe. Relie les deux −.'
 else if(p.charging&&s.step>=20&&!p.grid)help='Relie chaque départ au poste de même signe.'
 else if(s.step>=21&&s.step<=23&&p.grid)help='Choisis la destination du courant pour ce chapitre · '+destinations[s.step-20]+'.'
 else if(p.charging&&s.wires.length===available(s))help=s.step>=8&&!s.closed?'Circuit complet. Ferme l’interrupteur pour éclairer l’atelier.':'Câblage complet. Touche une borne pour retirer son câble.'
 const lamp=s.step<8?'':block(2,5,'02 · Éclairage')+'<button data-do="switch" class="'+(s.closed?'active':'')+'">Interrupteur <b>'+(s.closed?'Fermé · ON':'Ouvert · OFF')+'</b></button>'
 const grid=s.step<20?'':block(5,7,'03 · Distribution')+'<div class="selector">'+destinations.map((d,i)=>'<button data-do="route-'+i+'" class="'+(s.route===i?'active':'')+'">'+d+'</button>').join('')+'</div>'
 const battery=block(0,2,'01 · Charge')
 const more=body=>'<details><summary>Autres circuits</summary>'+body+'</details>'
 return '<div id="readout">'+readout(s)+'</div><p role="status" id="tip">'+(note||help)+'</p>'+
 (s.step>=20&&p.charging?grid+more(lamp+battery):s.step>=8&&p.charging?lamp+more(battery):battery+(s.step>=8?more(lamp+grid):''))+
 '<button class="primary" data-do="close">Retour à l’établi</button>'
}
