import {pay,materials} from './economy.js'

// Districts remain available in parallel. Each unlock affects the running simulation.
export const districts=[
 ['Halles de fonte','Faire circuler le métal','Entrepôt municipal · capacité +50 %',[0,30,18,8],'Livrer des lingots et des attaches aux magasiniers.',0],
 ['Puits de basalte','Alimenter la veine profonde','Foreuses · +2 minerais par tour',[0,16,30,14],'Extraire 400 minerais depuis la remise en marche de la cité.',400],
 ['Observatoire','Maintenir la lumière','Dynamos · pertes réduites',[0,0,45,24],'Éclairer sans interruption pendant 30 s, sans délester de récepteur.',30],
 ['Manufacture','Former une équipe d’automates','Assemblage · durée de cycle −20 %',[0,0,60,35],'Assembler 30 modules sous contrôle programmable.',30],
 ['Docks de cuivre','Lever les caissons','Turbines · +14 W disponibles',[0,45,12,48],'Actionner le treuil et la pompe ensemble à 48 tr/min ou plus pendant 20 s cumulées.',20],
 ['Le grand tram','Ouvrir la ligne des hauts fourneaux','Convoyeurs · deux places de plus',[0,60,80,65],'Faire circuler 240 pièces sur les convoyeurs.',240],
 ['Tour des marées','Équilibrer le réseau','Batteries · +100 J par cellule',[0,90,120,95],'Stocker simultanément 500 J sur un établi.',500],
 ['Cœur de la cité','Synchroniser les ateliers','Moteurs · +18 W disponibles',[0,150,240,150],'Restaurer cinq quartiers de la carte et assembler 60 modules/min pendant 20 s cumulées.',20]
]
export const built=(s,k)=>!!s.city?.[k]
export const storage=s=>200+150*(s.levels.battery||0)+(built(s,6)?100:0)
export function initialize(s){
 s.city??=Array(districts.length).fill(false)
 s.tasks??=Array(districts.length).fill(0)
}
export function track(s,dt,r){
 initialize(s)
 const a=s.tasks
 a[1]=s.gross[0]
 if(!built(s,2))a[2]=r.lamps&&!r.deficit?a[2]+dt:0
 a[3]+=r.automatic
 if(r.lifting)a[4]+=dt
 a[5]=s.gross[2]
 a[6]=Math.max(a[6],r.peakCharge)
 if(s.city.filter(Boolean).length>=5&&r.output>=60-1e-4)a[7]+=dt
}
export function restore(s,i){
 initialize(s)
 const [,,,cost,,need]=districts[i]
 if(s.city[i]||s.tasks[i]+1e-6<need)throw Error('Objectif encore en cours')
 for(const [j,n] of cost.entries())if(s.bins[j]<n)throw Error(materials[j]+' · '+(n-s.bins[j])+' manquent')
 cost.forEach((v,j)=>pay(s,j,v))
 s.city[i]=true
}
