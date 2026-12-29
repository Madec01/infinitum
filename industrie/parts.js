// Fixed pitch of 54 scene units, module 1.8. A cell is also the stable socket ID.
export const cols=7,rows=6,slots=Array.from({length:cols*rows},(_,i)=>i)
export const x=i=>i%cols,y=i=>Math.floor(i/cols)
export const label=i=>String.fromCharCode(65+x(i))+(y(i)+1)
export const distance=(i,j)=>Math.hypot(x(i)-x(j),y(i)-y(j))
export const parts={
 drill:{name:'Foreuse',stock:1,load:6,cost:[2,4],hint:'Extrait 4 minerais par tour.'},
 furnace:{name:'Fonderie',stock:1,load:9,cost:[2,5],hint:'2 minerais donnent 1 lingot.'},
 assembly:{name:'Assemblage',stock:1,load:6,cost:[2,6],hint:'3 pièces donnent 1 module. Protège les 6 dernières pièces.'},
 engine:{cost:[3,3],name:'Moteur à vapeur',stock:1,source:42,hint:'Vanne réglable de 20 à 60 tr/min. La pression disponible se partage entre les branches.'},
 turbine:{name:'Turbine',stock:1,source:28,unlock:0,hint:'Source indépendante de 28 W à 48 tr/min. Une seule source par arbre.'},
 ...Object.fromEntries([20,24,30,36,40].map(n=>['g'+n,{name:'Roue · '+n+' dents',stock:4,teeth:n,hint:'Contact automatique avec une roue de '+(60-n)+' dents voisine. La petite tourne plus vite, la grande force davantage.'}])),
 compound:{name:'Double 20 / 40',stock:0,teeth:20,upper:40,cost:[3,1],hint:'20 dents en bas, 40 en haut. Les roues du même étage engrènent à 60 dents.'},
 reducer:{name:'Double 40 / 20',stock:0,teeth:40,upper:20,cost:[3,1],hint:'40 dents en bas, 20 en haut. Les deux couronnes tournent ensemble.'},
 gearbox:{name:'Boîte de vitesses',stock:0,cost:[3,3],hint:'Deux ports alignés. De ×0,5 à ×2 à la sortie, avec 5 % de pertes.'},
 governor:{name:'Régulateur mécanique',stock:0,cost:[3,3],hint:'Adapte le rapport à la vanne pour viser 36 tr/min en sortie. Limité entre ×0,5 et ×2.'},
 clutch:{name:'Embrayage',stock:4,hint:'En ligne entre deux arbres. Ouvre la transmission sans démonter la branche.'},
 reverse:{name:'Inverseur',stock:2,hint:'Inverse le sens de rotation entre deux ports opposés.'},
 wheel:{name:'Volant',stock:2,hint:'Ajoute de l’inertie. L’arbre démarre plus lentement et continue sa course après la coupure.'},
 press:{name:'Presse',stock:1,cost:[3,1],load:13,hint:'1 lingot donne 3 pièces. Minimum 5 N·m.'},
 pump:{name:'Pompe',stock:1,cost:[3,1],load:13,hint:'Débit utile à partir de 36 tr/min. La galerie doit être éclairée pour évacuer l’eau.'},
 dynamo:{name:'Dynamo',stock:1,cost:[3,2],load:16,electric:true,hint:'Convertit la rotation en courant. Jusqu’à 24 W, avec des pertes à haut régime.'},
 battery:{name:'Batterie',stock:3,electric:true,only:true,hint:'Réserve de 200 J. Absorbe les surplus et restitue jusqu’à 18 W si la production baisse.'},
 lamp:{name:'Lampe',stock:3,electric:true,only:true,watts:6,hint:'Éclaire la galerie avec 6 W. Les récepteurs prioritaires passent en premier.'},
 winch:{name:'Treuil',stock:2,electric:true,only:true,watts:14,hint:'Fournit 14 W utiles aux verrières et lève les charges lourdes.'},
 relay:{name:'Interrupteur',stock:3,electric:true,only:true,hint:'Ouvre ou ferme tous les départs reliés à cette borne.'},
 auto:{name:'Régulateur',stock:2,electric:true,only:true,unlock:1,hint:'Relié à une dynamo, réduit son effort quand la réserve est pleine. Automatise aussi les livraisons.'}
}
export const links={
 shaft:{name:'Axe',eff:.99,reach:1,stock:14,hint:'Entre voisins en ligne. Très peu de pertes.'},
 belt:{name:'Courroie',eff:.89,reach:4,stock:6,hint:'Jusqu’à quatre cases, même en diagonale. Laisse le trajet libre.'},
 chain:{name:'Chaîne',eff:.96,reach:3,stock:4,hint:'Trois cases au maximum, plus efficace que la courroie.'},
 wire:{name:'Câble',stock:14,hint:'Paire isolée entre deux bornes électriques. Peut franchir les arbres.'}
}
export function supply(s,type){
 const p=parts[type]||links[type]
 if(p.unlock!=null&&!s.done[p.unlock])return 0
 return p.stock+(s.owned[type]||0)
}
export const remaining=(s,type)=>supply(s,type)-[s,...(s.others||[])].reduce((a,v)=>a+Object.values(v.nodes).filter(n=>n.type===type).length+v.edges.filter(e=>e.type===type).length,0)
export const node=type=>({type,dir:0,on:!parts[type].source,speed:type==='turbine'?48:30,priority:false,charge:0,turn:0,rpm:0,stroke:0})
export const orders=[
 [['Pont',6,'pièces','Livrer les fixations du pont.','Turbine'],['Canaux',18,'m³','Pomper dans la galerie éclairée.','Régulateur'],['Verrières',120,'J','Fournir du courant aux récepteurs.','Moteur de secours']],
 [['Fonderie',10,'pièces','Livrer les attaches des hauts fourneaux.','Cheminée et fonderie'],['Écluses',32,'m³','Pomper avec lampe et treuil en service.','Écluses et pompe'],['Quais',300,'J','Lever les charges au treuil.','Dirigeable et batterie']],
 [['Viaduc',12,'pièces','Consolider les arches du viaduc.','Pont et boîte de vitesses'],['Drainage',40,'m³','Pomper sous éclairage avec une presse entraînée.','Vannes et régulateur mécanique'],['Gare',400,'J','Maintenir treuil et éclairage pendant les coupures de production électrique. Seuls les joules du treuil sur réserve comptent.','Gare et assemblage']]
]
export const capacity=(s,n)=>(parts[n.type].source||0)+(n.type==='engine'?(s.upgrade||0)*12+(s.city?.[7]?18:0):n.type==='turbine'&&s.city?.[4]?14:0)
export const upgradeCost=s=>4*(1+(s.upgrade||0))
export const challenges=['Utiliser six pièces au maximum.','Maintenir un seul moteur en marche.','Dissiper au maximum 10 % de la production électrique.']

export function teethAt(n,level){
 const p=parts[n.type]
 return p.upper?(level?p.upper:p.teeth):(n.plane||0)===level?p.teeth:0
}
