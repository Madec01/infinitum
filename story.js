import {pairs,efficiency} from './factory.js'
export const chapters=['La première étincelle','Les profondeurs','Les dormeurs','La cité','Le cœur d’Infinitum']
export const machines=['Dynamo','Presse','Pompe','Horloge','Résonateur']
export const goals=[
 [0,'Réveiller le moteur','Voilà 147 ans que la dernière roue s’est arrêtée. Un souffle de vapeur subsiste sous le levier.','Tirer le levier'],
 [0,'Relier la dynamo','Le moteur tourne à vide. Installe les deux pignons pour transmettre la rotation à la dynamo.','Monter les pignons'],
 [0,'Rallumer l’atelier','La lampe demande 80 joules. Chaque tour de la dynamo recharge la batterie.','Allumer la lampe'],
 [1,'Ouvrir les profondeurs','Sous la lampe, un plan apparaît. Une presse peut refaire les attaches du monte-charge.','Installer la presse'],
 [1,'Réparer le monte-charge','La presse exige 14 N·m. Choisis un petit pignon moteur pour gagner en couple.','Descendre'],
 [1,'Assécher la galerie','Un martèlement monte du puits inondé. Entraîne la pompe à au moins 45 tr/min.','Ouvrir la galerie'],
 [2,'Les six dormeurs','Six automates attendent sous la ville. Leur horloge réclame exactement 30 tr/min.','Remonter l’horloge'],
 [2,'Accorder les roues','Décale le secteur bleu pour qu’il rencontre le secteur doré au point de contact.','Éveiller les automates'],
 [3,'Le quartier des verriers','Les automates déroulent les câbles. Alimente les fours à 45 tr/min pour rallumer la rive.','Rallumer les verrières'],
 [3,'Les quais du ciel','Embraye la pompe à 30 tr/min. Ses pistons soulèveront les dirigeables du port.','Alimenter les quais'],
 [3,'La tour du guet','Embraye l’horloge à 20 tr/min. Un message du premier mécanicien se cache sous son cadran.','Relancer la tour'],
 [4,'Le cœur d’Infinitum','« Nous avons arrêté le cœur pour le sauver. » Accorde le résonateur à 60 tr/min, sans surcharge.','Relancer le cœur'],
 [4,'La cité respire','Au premier battement, les cloches répondent. La ville tourne de nouveau. Ton atelier reste ouvert.','Voir le journal']
]
export const initial=()=>({step:0,ratio:2,level:0,charge:0,work:0,turn:0,rpm:0,offset:2,
 on:[true,true,true,true,true],spin:[0,0,0,0,0],music:.75,fx:.6,muted:false})
export const installed=s=>[true,s.step>=4,s.step>=5,s.step>=6,s.step>=11]
export const targets=[0,0,80,0,6,12,4,2,220,400,650,10,0]
export function stats(s){
 const ratio=pairs[s.ratio].ratio, cap=32+s.level*12
 const load=installed(s).reduce((a,v,i)=>a+(v&&s.on[i]?[10,13,9,3,14][i]:0),0)
 const demand=s.step<2?0:ratio*load/efficiency
 const rpm=s.step===0?0:s.step===1?30:30*ratio*Math.min(1,cap/demand)
 const torque=cap*efficiency/Math.PI/ratio
 return {cap,demand,rpm,torque,watts:s.step>=2&&s.on[0]?s.rpm*.3:0}
}
export function status(s){
 const {rpm,torque,demand,cap}=stats(s),i=s.step
 const target=targets[i],energy=i===2||i>=8&&i<=10
 let hint='',menu='drive'
 const branch=[,,0,,1,2,3,3,0,0,0,4][i]
 if(branch!=null&&!s.on[branch]){hint='Embrayer · '+machines[branch];menu='machines'}
 else if(i===4&&torque<14)hint='Augmenter le couple'
 else if(i===5&&rpm<44.99)hint='Accélérer la pompe'
 else if((i===6||i===7)&&Math.abs(rpm-30)>.01)hint='Régler la vitesse'
 else if(i===7&&s.offset){hint='Aligner les secteurs';menu='sync'}
 else if(i===9&&!s.on[2]){hint='Embrayer la pompe';menu='machines'}
 else if(i===10&&!s.on[3]){hint='Embrayer l’horloge';menu='machines'}
 else if(i>=8&&i<=10&&Math.abs(rpm-[45,30,20][i-8])>.01)hint='Régler la vitesse'
 else if(i===11&&rpm<59.99)hint='Régler la vitesse'
 if(hint&&demand>cap&&s.on[branch]&&![4,7].includes(i)){hint='Réduire la charge';menu='machines'}
 const value=energy?s.charge:s.work
 return {hint,menu,value,target,energy,ready:!hint&&value>=target,unit:energy?'J':i===4?'attaches':i===5?'m³':i===7?'contacts':'tours'}
}
export function advance(s){
 const a=status(s)
 if(!a.ready||s.step===12)return false
 if(a.energy)s.charge-=a.target
 s.step++;s.work=0
 if(s.step===5)s.on[1]=false
 if(s.step===6)s.on[2]=false
 if(s.step===11)s.on[3]=s.on[2]=false
 return true
}
export function tick(s,dt){
 const p=stats(s),i=s.step
 s.rpm+=(p.rpm-s.rpm)*(1-Math.exp(-dt*2))
 const turns=s.rpm*dt/60,prev=s.turn
 s.turn+=turns
 if(i<2)return
 s.charge=Math.min(1200,s.charge+p.watts*dt)
 installed(s).forEach((v,j)=>{if(v&&s.on[j]&&(j!==1||p.torque>=14))s.spin[j]+=turns})
 const a=status(s)
 if(!a.hint&&!a.energy&&a.target&&Math.abs(p.rpm-s.rpm)<.5){
  const n=i===7?Math.floor(s.turn)-Math.floor(prev):i===5?turns*2:turns
  s.work=Math.min(a.target,s.work+n)
 }
}
