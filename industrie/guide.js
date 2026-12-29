import {parts,links,label,distance,slots,orders} from './parts.js'
import {tech} from './economy.js'
import {districts} from './districts.js'
import {routes} from './routes.js'
import {topology} from './mechanical.js'

export const topics={
 stock:['La réserve','Choisis une pièce et touche un socle. Une étoile ajoute un raccourci en bas. Les pièces démontées retournent en réserve.'],
 links:['Les transmissions','Glisse entre deux machines pour tirer un axe, une courroie ou un câble. Relier permet de choisir le type.'],
 bins:['Les stocks','Chaque colis rejoint la réserve à la fin de son trajet. Un seuil garde de la matière pour tes chantiers. Une valeur négative par minute indique que le stock baisse.'],
 improve:['Les investissements','Touche une amélioration pour comparer les effets avant de payer. Elle profite à tous les ateliers.'],
 automation:['Les automates','Après le pont ou le premier module, choisis un capteur, un seuil et une action. Pour éviter les démarrages incessants, utilise deux seuils différents pour démarrer et arrêter.'],
 plans:['Les plans','Crée un plan de ton établi, puis touche le coin où poser la copie. Elle utilise ton matériel et repart avec des batteries vides.'],
 areas:['Les ateliers','Une annexe ajoute 42 socles. Chaque moteur alimente son propre atelier. Les convoyeurs partagent les matières entre tous les sites.'],
 city:['Les quartiers','Fais glisser le panorama. Chaque repère précise le service à assurer et les matériaux à livrer. Cinq quartiers restaurés ouvrent les lignes régionales.'],
 lines:['Les lignes régionales','Choisis une liaison commerciale. Chaque kilomètre consomme une cargaison et demande des machines actives. Les seuils de stock évitent de tout expédier.'],
 valve:['La vanne','Accélère en glissant sur le volant rouge. Une vitesse plus élevée laisse moins de force aux machines sur le même arbre.'],
 more:['Modifier le montage','Déplace, remplace ou démonte la pièce sélectionnée. Le remplacement garde les liaisons compatibles. Annuler restaure aussi les stocks de cet instant.'],
 report:['Le bilan','Compare puissance demandée et disponible. Un moteur surchargé ralentit même si un autre site dispose de puissance libre.'],
 layer:['Les calques','Touche à nouveau ce bouton pour passer des arbres au courant, puis aux matières. Touche une machine pour consulter son diagnostic.'],
 electricity:['Le courant','La dynamo reçoit un mouvement par un axe. Sa sortie électrique alimente une lampe ou une batterie par câble. Le courant reste dans le circuit relié.'],
 overload:['La surcharge','Le moteur ne peut plus tenir son régime. Ralentis la vanne ou coupe une branche. Une presse bloquée peut manquer de couple.'],
 transport:['Le convoyeur','Le produit est disponible quand il arrive au bout du rail. Un convoyeur saturé suspend la fabrication. Améliore sa vitesse dans les investissements.'],
 build:['Construire au doigt','Glisse un favori sur un socle pour le poser. Touche le favori pour la pose en série, puis × pour quitter. Maintiens une machine pour la déplacer.'],
 campaign:['Le but du jeu','Rallume le cœur de la cité. Restaure cinq autres quartiers et tiens une cadence de 60 modules par minute pendant 20 secondes cumulées. Livre ensuite 150 lingots, 240 pièces et 150 modules. Tu peux continuer à étendre ton réseau après ce chantier.']
}
const tips={
 engine:'Relie son arbre aux machines. Touche le moteur pour ouvrir ou fermer sa vanne.',
 drill:'Relie-la au moteur. Le minerai arrive en stock au bout du convoyeur.',
 furnace:'Donne-lui un axe en rotation. Elle puise le minerai dans le stock partagé.',
 press:'Relie-la à un arbre assez puissant. Si elle se bloque, réduis la vitesse ou allège la charge.',
 assembly:'Elle consomme les pièces au-dessus du seuil protégé. Les modules servent à agrandir le parc.',
 dynamo:'Entraîne-la par un axe, puis tire un câble vers un récepteur.',
 pump:'Entraîne-la et allume une lampe. Contrôle le débit avec le calque des arbres.',
 battery:'Relie-la au circuit de la dynamo. Surveille la charge dans le calque Courant.',
 lamp:'Relie-la à une dynamo ou à une batterie. Touche Priorité pour la maintenir allumée.',
 winch:'Utilise une réserve si la dynamo ne suffit pas. Vérifie les watts disponibles.',
 turbine:'Touche-la pour la démarrer et donne-lui un arbre indépendant.',
 compound:'Place une roue de 40 en bas et une de 20 en haut sur deux socles voisins de cet axe.',
 reducer:'Place une roue de 20 en bas et une de 40 en haut sur deux socles voisins de cet axe.',
 gearbox:'Ouvre Rapport pour comparer les vitesses de sortie sans reconstruire ton montage.',
 relay:'Touche le boîtier pour ouvrir ou fermer le circuit.',
 clutch:'Aligne les deux axes puis touche la pièce pour isoler la branche.',
 auto:'Câble-le à la dynamo et à une batterie. Les règles personnalisées sont accessibles dans Bilan.',
 shaft:'Glisse du centre de la première machine au centre de sa voisine.',
 wire:'Glisse entre deux bornes électriques. Une ligne lumineuse indique le passage du courant.'
}
export const catalog={...topics}
for(const [id,p] of Object.entries({...parts,...links})){
 const extra=tips[id]||(p.teeth?'Les roues doivent être au même étage. Utilise Monter ou Descendre.':p.only?'Utilise un câble.':'Vérifie le sens et la vitesse avec Calques.')
 catalog[id]=[p.name,p.hint+' '+extra]
}
for(const [id,[name,text]] of Object.entries(tech))catalog['tech-'+id]=[name,text+'. Compare la projection avant de confirmer.']
for(const [i,[name,,gift,,task]] of districts.entries())catalog['district-'+i]=[name,task+' Gain · '+gift+'.']
for(const [i,[name,need,,bonus]] of routes.entries())catalog['route-'+i]=[name,need+'. '+bonus+'.']
for(const [i,group] of orders.entries())for(const [j,[name,n,unit,task,gift]] of group.entries())catalog['job-'+i+'-'+j]=[name,task+' Objectif · '+n+' '+unit+'. Gain · '+gift+'.']

export function destination(s){
 if(s.city?.[7])return 'Le cœur est rallumé. Développe tes lignes régionales et tes ateliers à ton rythme.'
 if(!s.done[0])return 'Rouvre le pont pour faire entrer une turbine dans l’atelier.'
 if(!s.gross[3])return 'Fabrique un module avec l’assemblage pour préparer ton premier agrandissement.'
 const count=s.city?.slice(0,7).filter(Boolean).length||0
 if(count<5)return 'Choisis tes prochains quartiers dans Cité. Encore '+(5-count)+' à restaurer avant de synchroniser les ateliers.'
 return 'Va dans Cité → Cœur de la cité. Tiens 60 modules/min et réunis le matériel demandé.'
}

const production=['engine','drill','furnace','press','assembly']
const milestones=[1,2,3,4,6]
const explanations=['Le moteur fournit la force.','La foreuse extrait le minerai.','La fonderie transforme le minerai en lingots.','La presse transforme les lingots en pièces.','L’assemblage transforme 3 pièces en 1 module.']
export function lesson(s,ui,electric=false){
 const line=electric?['turbine','dynamo','lamp']:production
 const stages=electric?[1,2,3]:milestones
 const roles=electric?['La turbine fournit un second arbre indépendant.','La dynamo convertit la rotation en courant.','La lampe éclaire la galerie en consommant 6 W.']:explanations
 if(electric&&!s.done[0])return {step:1,title:'La turbine du pont',text:'Répare le pont pour débloquer la turbine.',action:'guideStart',button:'Me guider'}
 if(electric&&Object.values(s.nodes).some(n=>n.type==='lamp'&&n.watts>=6))return {step:4,title:'La galerie est éclairée',text:s.done[2]?'Avec une pompe en rotation, tu peux maintenant évacuer l’eau.':'Garde la lampe allumée. Le courant consommé compte pour les verrières.',action:'guideSkip',button:'Terminer'}
 if(!electric&&s.done[0]&&s.gross[3])return {step:7,title:'Premier module',text:'Ton premier module est prêt. Choisis la suite.',action:'after',button:'Continuer'}
 if(!electric&&s.site!==0)return {step:1,title:'Retour à l’établi',text:'Le premier montage se trouve sur le site initial.',action:'visit:0',button:'Retour'}
 const ids=Object.keys(s.nodes).map(Number)
 const find=t=>ids.filter(i=>s.nodes[i].type===t).sort((a,b)=>Math.abs(s.nodes[b].rpm)-Math.abs(s.nodes[a].rpm))[0]
 const free=slots.filter(i=>!s.nodes[i])
 const trouble=(step,title,text,action='help',button='Aide')=>({step,title,text,action,button})
 if(!electric&&!s.done[0]&&s.bins[2]>=6&&s.goods[0]>=6)return trouble(5,'Réparer le pont','Livre 6 pièces pour obtenir une turbine.','job:0','Pont →')
 for(let j=0;j<line.length;j++){
  const type=line[j],id=find(type),n=s.nodes[id],step=stages[j],title=parts[type].name
  if(j===4&&!s.done[0])return trouble(5,'Les fixations du pont','Le convoyeur dépose tes pièces. Pont · '+s.bins[2]+' sur 6 en stock.','bins','Stocks')
  if(!n){
   if(type==='turbine'){
    const site=s.others.find(v=>Object.values(v.nodes).some(n=>n.type==='turbine'))
    if(site)return trouble(step,title,'Ta turbine est installée dans un autre atelier.','visit:'+site.site,'Y aller')
   }
   const prev=find(line[j-1])
   const start=electric?29:15
   const socket=prev==null?free.includes(start)?start:free[0]:[prev+1,prev+7,prev-1,prev-7].find(i=>free.includes(i)&&distance(i,prev)===1)
   if(socket==null)return trouble(step,title,'Libère un socle voisin ou utilise une courroie pour franchir un espace.','stock','Ajouter')
   const placing=ui.mode==='place'&&ui.type===type
   const confirm=placing&&ui.preview&&!ui.preview.error
   return {step,title,text:placing?(confirm?'Vérifie la position puis touche Poser.':'Touche le socle entouré '+label(socket)+' pour poser la pièce.'):roles[j],type,
    target:socket,action:confirm?'confirm':'teach:'+type,button:confirm?'Poser':placing?null:'Choisir',highlight:confirm?'confirm':placing?null:type}
  }
  if(!n.on){
   if(type==='engine'&&!ids.some(i=>parts[s.nodes[i].type].source&&s.nodes[i].on))
    return {step,title:'Réveiller l’atelier',text:'Touche Démarrer. Le moteur entraîne la foreuse par un axe.',highlight:'power',target:id}
   return {step,title,text:'La machine est à l’arrêt. Active-la pour reprendre.',target:id,action:'wake:'+id,button:'Activer'}
  }
  if(type==='lamp'&&s.edges.some(e=>e.type==='wire'&&(e.a===id||e.b===id))){
   return trouble(step,title,n.fault||'Vérifie le courant entre la dynamo et la lampe.','report','Bilan')
  }
  if(j>0&&!n.driven){
   const near=type==='lamp'?[find('dynamo')]:ids.filter(i=>s.nodes[i].driven&&s.nodes[i].rpm&&!parts[s.nodes[i].type].only).sort((a,b)=>distance(id,a)-distance(id,b))
   for(const from of near){
    const type=n.type==='lamp'?'wire':distance(id,from)===1?'shaft':'belt'
    try{topology({...s,edges:[...s.edges,{a:from,b:id,type}]})}catch{continue}
    const confirm=ui.mode==='link'&&ui.preview?.id===id&&!ui.preview.error&&ui.selected===from&&ui.type===type
    return {step,title:'Relier · '+links[type].name,text:confirm?'Le trajet est libre. Confirme la liaison.':'Glisse de '+label(from)+' à '+label(id)+' ou touche Tracer pour préparer la liaison.',
     from,target:id,action:confirm?'confirm':'trace:'+from+','+id+','+type,button:confirm?'Relier':'Tracer',highlight:confirm?'confirm':null}
   }
   return trouble(step,title,'Aucun trajet libre. Vérifie l’embrayage ou rapproche cette machine avec un appui long.','links','Relier')
  }
  if(electric)continue
  if(type==='assembly'&&n.fault?.includes('Seuil')&&s.reserve[2]===6)return {step,title,text:'Les 6 dernières pièces sont protégées. À 9 pièces, l’assemblage peut en utiliser 3.',target:id}
  if(n.blocked||n.fault?.includes('Seuil')||n.fault==='Stock plein'&&!s.gross[j-1])return trouble(step,title,n.blocked?'Couple insuffisant. Ralentis le moteur ou allège son arbre.':n.fault+' · ajuste le seuil ou libère de la place.',n.blocked?'report':'bins',n.blocked?'Bilan':'Stocks')
  if(j&&s.gross[j-1]===0)return {step,title,text:roles[j]+' Observe le convoyeur et les stocks.',target:id,highlight:'bins'}
 }
 return trouble(6,'Premier module','Garde assez de pièces au-dessus du seuil de réserve.','bins','Stocks')
}

export function notebook(){
 const key='infinitum-guide-36'
 const prefs={started:false,active:true,electric:false,cards:true,seen:[]}
 try{Object.assign(prefs,JSON.parse(localStorage.getItem(key)))}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
 function discover(k){
  if(!prefs.cards||!Object.hasOwn(catalog,k)||prefs.seen.includes(k))return false
  prefs.seen.push(k);save();return true
 }
 return {prefs,save,discover}
}
export function book(){
 const groups=[['Premiers gestes',topics],['Machines et roues',parts],['Liaisons',links],['Améliorations','tech-'],['Chantiers','job-'],['Quartiers','district-'],['Transport','route-']]
 return groups.map(([title,group])=>{
  const keys=typeof group==='string'?Object.keys(catalog).filter(k=>k.startsWith(group)):Object.keys(group)
  return '<h3>'+title+'</h3>'+keys.map(k=>'<details><summary>'+catalog[k][0]+'</summary>'+catalog[k][1]+'</details>').join('')
 }).join('')
}
