import {pay} from './economy.js'
import {plan,stamp} from './plans.js'
export const titles=['Établi','Annexe','Forge','Complexe','Cité','Région','Arsenal céleste']
export const name=i=>titles[i]||'Région '+(i-4)
export const sites=s=>[s,...(s.others||[])].sort((a,b)=>(a.site||0)-(b.site||0))
const scope=['site','nodes','edges','rules','manual','clock','phase','scan','parcels','freight','running']
export function local(s){
 return Object.fromEntries(scope.map(k=>[k,s[k]]))
}
export function normalize(s){
 s.site??=0;s.others??=[];s.rules??=[]
}
export function visit(s,id){
 normalize(s)
 if(s.site===id)return
 const i=s.others.findIndex(v=>v.site===id)
 if(i<0)throw Error('Atelier inconnu')
 const next=s.others[i]
 s.others[i]=local(s)
 Object.assign(s,local(next))
}
export function expansion(s){
 const i=1+(s.others?.length||0)
 const cost=[0,5,18,45,95,160,320][i]||Math.min(2400,(i-5)*240)
 const gates=[0,0,1,2,3,5,8]
 const missing=(gates[i]??8)-(s.city||[]).filter(Boolean).length
 return {i,cost,missing}
}
export function expand(s,copy=false){
 normalize(s)
 const {i,cost,missing}=expansion(s)
 if(missing>0)throw Error('Restaure encore '+missing+' quartier(s) de la carte.')
 const data=copy?plan(s):null
 pay(s,3,cost)
 s.others.push({site:i,nodes:{},edges:[],rules:[],parcels:[]})
 visit(s,i)
 if(data)stamp(s,data,0)
}
export function panelAreas(s,btn){
 const {i,cost,missing}=expansion(s)
 const need=missing>0?' · '+missing+' quartier(s) à restaurer':s.bins[3]<cost?' · il manque '+(cost-s.bins[3])+' modules':''
 return '<p>'+i*42+' socles · les ateliers tournent en parallèle. Leurs convoyeurs rejoignent la même réserve. Les moteurs, circuits et règles sont locaux.</p>'+
 sites(s).map(v=>{
  const id=v.site||0
  return btn('visit:'+id,'<span>'+name(id)+' · '+Object.keys(v.nodes).length+'/42<em>'+(v.running?'En marche':'Au repos')+' · '+(v.freight||0)+' colis livrés · '+(v.rules?.length||0)+' règles</em></span>'+(s.site===id?'Ici':'Ouvrir'))
 }).join('')+'<h3>'+name(i)+' · +42 socles</h3><p>'+cost+' modules pour le terrain'+need+'</p>'+
 btn('expand','Agrandir','brass',!!need)+btn('cloneArea','Construire une copie de cet atelier','',!!need||!Object.keys(s.nodes).length)+
 '<p>La copie consomme aussi le matériel nécessaire. Les stocks, les charges et les colis restent sur place.</p>'+btn('city','Voir la cité')+btn('plans','Mes plans')
}
