import {materials,pay} from './economy.js'

export const routes=[
 ['Voie ferrée','Treuil alimenté',[0,2,6,2],'5 km · wagons rapides, trajet des colis raccourci de 25 %'],
 ['Aqueduc','Pompage sous éclairage',[8,0,3,2],'5 km · admission hydraulique, +12 W par turbine'],
 ['Poste aérienne','Treuil alimenté et pompage simultané',[0,0,6,4],'5 km · les prochains terrains coûtent 20 % de moins']
]
export const available=s=>(s.city||[]).filter(Boolean).length>=5
export const routeBonus=(s,i)=>(s.km?.[i]||0)>=5
export function ship(s,r,dt){
 if(s.route==null||s.route<0)return
 const i=s.route
 const load=routes[i][2]
 const speed=[r.winches,r.water/1.5,Math.min(r.winches,r.water/1.5)][i]
 const missing=load.findIndex((q,j)=>q&&s.bins[j]-s.reserve[j]<q)
 s.stop=!speed?routes[i][1]+' requis':missing!==-1?materials[missing]+' · stock libre insuffisant':''
 if(s.stop)return
 s.track[i]+=speed*dt/8
 if(s.track[i]>=1){
  load.forEach((q,j)=>pay(s,j,q))
  s.track[i]--
  s.km[i]++
 }
}
export function lineStatus(s){
 const i=s.route
 if(i==null||i<0)return 'Aucune expédition en cours'
 return routes[i][0]+' · '+s.km[i]+' km · '+(s.stop||Math.floor(s.track[i]*100)+' % du prochain km')
}
export function lines(s,btn){
 if(!available(s))return '<p>La guilde du transport ouvre ses lignes après cinq restaurations sur la carte de la cité.</p>'+btn('city','Carte de la cité')
 return '<p>Une seule ligne active. La guilde emploie les machines en marche et prélève sa cargaison à chaque kilomètre. Les seuils des stocks sont respectés.</p><h3 id="distance">'+lineStatus(s)+'</h3>'+
 btn('route:-1','Suspendre les expéditions')+routes.map(([name,need,cost,gift],i)=>
 btn('route:'+i,'<span>'+name+' · '+(s.km?.[i]||0)+' km<em>'+need+' · '+cost.map((q,j)=>q?q+' '+materials[j].toLowerCase():'').filter(Boolean).join(', ')+'</em><em>'+(routeBonus(s,i)?'✓ ':'')+gift+'</em></span>'+(s.route===i?'●':'›'),s.route===i?'active':'')).join('')+btn('bins','Protéger mes stocks')
}
