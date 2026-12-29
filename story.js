import {pairs,efficiency} from './factory.js'

export const chapters=['Le moteur','La transmission','La dynamo','La lumière','La presse','La pompe','L’horloge','La cité','Le cœur']
export const machines=['Dynamo','Presse','Pompe','Horloge','Résonateur']
// Each row describes the current problem, the action that resolves it and any measured work.
export const goals=[
 [0,'Réveiller le moteur','Après 147 ans de silence, il reste un peu de vapeur dans la chaudière. Tire le levier pour libérer la pression.','Tirer le levier'],
 [0,'Trouver le bon régime','Le moteur tousse au ralenti. Sur le cadran, un trait de laiton indique 30 tours par minute. Règle la vapeur et observe quatre tours.','Bloquer le régulateur',4,'tours'],
 [1,'Les roues immobiles','Le moteur tourne seul. Deux axes vides le séparent des grandes roues. Monte les pignons pour transmettre le mouvement.','Monter les pignons'],
 [1,'Prendre de la vitesse','La première roue entraîne la seconde. Essaie un pignon moteur plus grand pour atteindre 45 tr/min sur six tours.','Valider la transmission',6,'tours'],
 [2,'La bobine de cuivre','Le plan de la salle est illisible dans le noir. Une dynamo convertira la rotation des roues en courant électrique.','Installer la dynamo'],
 [2,'Un courant perdu','La dynamo tourne, mais la batterie est vide. Relie les deux pôles pour fermer le circuit de charge.','Vérifier la batterie',120,'J'],
 [2,'La réserve','Débraye la dynamo. Si le courant tombe à zéro et que la batterie garde sa charge, tu peux alimenter un appareil.','Ouvrir le coffre électrique'],
 [3,'Une lampe de secours','Dans le coffre, tu trouves une lampe et un interrupteur. Fixe la lampe au fond de l’établi.','Installer la lampe'],
 [3,'Fermer le circuit','Fais passer le fil positif par l’interrupteur et ramène le fil négatif à la batterie. Ferme ensuite l’interrupteur.','Observer le filament',5,'s'],
 [3,'Tenir la lumière','La lampe consomme 2 W. Remets la dynamo en prise et vérifie que la réserve remonte pendant que la lampe éclaire.','Lire le plan',8,'s'],
 [4,'La cage suspendue','Le plan mène à un monte-charge. Ses attaches ont cédé. Une vieille presse permettrait de les refaire.','Installer la presse'],
 [4,'Former une attache','Le piston résiste. Il faut au moins 14 N·m de couple. Réduis la vitesse avec un petit pignon moteur pour gagner en force.','Essayer l’attache',1,'attache'],
 [4,'Sertir les renforts','L’attache tient. Pour comprimer les douze renforts, il faut désormais 18 N·m. Vérifie le couple dans Pignons.','Fixer les renforts',12,'renforts'],
 [4,'Le premier voyage','La cage est solide. Débraye la presse et réserve 180 J pour le treuil électrique.','Descendre dans la galerie',180,'J'],
 [5,'La galerie noyée','La cage s’arrête au ras de l’eau. Une conduite rejoint l’atelier. Raccorde une pompe pour vider la galerie.','Installer la pompe'],
 [5,'Amorcer la pompe','De l’air reste dans la conduite. Fais tourner la pompe à 20 tr/min pour remplir lentement le premier réservoir.','Ouvrir la vanne',6,'m³'],
 [5,'Vider la galerie','Le tuyau est plein. Accélère à 45 tr/min au moins pour évacuer les 48 m³ qui bloquent la porte.','Franchir la porte',48,'m³'],
 [6,'Les six dormeurs','Six automates sont figés derrière la porte. Leur mécanisme commun a perdu son horloge.','Installer l’horloge'],
 [6,'Retrouver la cadence','Le balancier doit retrouver son rythme. Règle les roues à 30 tr/min pendant six tours.','Examiner les secteurs',6,'tours'],
 [6,'Accorder les roues','Décale le secteur bleu pour qu’il rencontre le secteur doré au point de contact. Quatre impulsions réveilleront les automates.','Éveiller les automates',4,'contacts'],
 [7,'La ligne de la cité','Les automates ont déroulé une paire de câbles jusqu’au poste de distribution. Relie le départ de la batterie au poste.','Ouvrir le poste'],
 [7,'Le quartier des verriers','Règle les roues à 45 tr/min. Au tableau électrique, envoie 220 J aux verrières pour allumer les fours.','Rallumer les verrières',220,'J livrés'],
 [7,'Les quais du ciel','Dirige le courant vers les quais. Embraye la pompe à 30 tr/min pour actionner les treuils pendant la livraison.','Alimenter les quais',400,'J livrés'],
 [7,'La tour du guet','Alimente la tour et entraîne l’horloge à 20 tr/min. Un message se cache sous son cadran.','Relancer la tour',650,'J livrés'],
 [8,'Le dernier avertissement','« Nous avons arrêté le cœur pour le sauver. » Les plans montrent une pièce manquante. Les automates peuvent la reconstruire.','Installer le résonateur'],
 [8,'Le cœur d’Infinitum','Accorde le résonateur à 60 tr/min sans surcharge. Débraye les autres machines pour libérer de la puissance.','Relancer le cœur',15,'tours'],
 [8,'La cité respire','Au premier battement, les cloches répondent. La ville tourne de nouveau. Ton atelier reste ouvert.','Voir le journal']
]
export const initial=()=>({version:21,step:0,ratio:2,level:0,charge:0,work:0,turn:0,rpm:0,offset:2,
 steam:15,wires:[],closed:false,route:0,on:[true,true,true,true,true],spin:[0,0,0,0,0],music:.75,fx:.6,muted:false})
export const installed=s=>[5,11,15,18,25].map(n=>s.step>=n)
export const lines=['01','23','45','67','89','ab','cd']
export const destinations=['Coupé','Verrières','Quais','Tour']
export const available=s=>s.step>=20?7:s.step>=8?5:s.step>=5?2:0
export function connect(s,a,b){
 const link=[a,b].sort().join('')
 if(!lines.slice(0,available(s)).includes(link)||s.wires.includes(link))return false
 s.wires.push(link)
 return true
}
export function restore(saved){
 const s=Object.assign(initial(),saved)
 if(saved&&saved.version!==21){
  s.step=[0,2,5,10,11,15,18,19,21,22,23,25,26][saved.step]??0
  s.steam=s.step>=2?30:15
  s.wires=lines.slice(0,available(s))
  s.closed=s.step>=8
  if(s.step!==11&&s.step!==18&&s.step!==25)s.work=0
 }
 return s
}
export function stats(s){
 const ratio=pairs[s.ratio].ratio,cap=32+s.level*12
 const load=installed(s).reduce((a,v,i)=>a+(v&&s.on[i]?[10,13,9,3,14][i]:0),0)
 const demand=s.step<3?0:ratio*load/efficiency
 const rpm=s.step===0?0:s.step<3?s.steam:30*ratio*Math.min(1,cap/demand)
 const torque=cap*efficiency/Math.PI/ratio
 const has=(from,to)=>lines.slice(from,to).every(l=>s.wires.includes(l))
 const charging=has(0,2),lighting=has(2,5),grid=has(5,7)
 const watts=s.step>=5&&s.on[0]&&charging?s.rpm*.3:0
 const lit=lighting&&s.closed&&(s.charge>0||watts>=2)
 return {cap,demand,rpm,torque,watts,charging,lighting,grid,lit}
}
export function status(s){
 const {rpm,torque,demand,cap,charging,lighting,grid,lit}=stats(s),i=s.step
 const target=goals[i][4]||0,energy=i===5||i===13
 const value=energy?s.charge:s.work,unit=goals[i][5]
 const district=i>=21&&i<=23
 const need=i===11||i===12?1:i===15||i===16||i===22?2:i===18||i===19||i===23?3:i===25?4:null
 const ask=(hint,menu='drive')=>({hint,menu,ready:false,target,value,unit,energy})
 if(i===1&&s.steam!==30)return ask('Régler la vapeur','steam')
 if(i===5||i===9||district||i===13&&s.charge<target||i===8&&s.charge<10){
  if(!charging)return ask('Relier la batterie','board')
  if(!s.on[0])return ask('Embrayer la dynamo','machines')
 }
 if(i===6&&s.on[0])return ask('Débrayer la dynamo','machines')
 if((i===8||i===9)&&(!lighting||!s.closed||!lit))return ask('Câbler la lampe','board')
 if(i===13&&s.on[1])return ask('Débrayer la presse','machines')
 if(need!==null&&!s.on[need])return ask('Embrayer · '+machines[need],'machines')
 if((district||i===20)&&!grid)return ask('Relier la cité','board')
 if(district&&s.route!==i-20)return ask('Diriger le courant','board')
 if((i===11&&torque<14)||(i===12&&torque<18))return ask('Augmenter le couple')
 const requested=({3:45,15:20,16:45,18:30,19:30,21:45,22:30,23:20,25:60})[i]
 if(requested&&(i===16?rpm<44.99:Math.abs(rpm-requested)>.01)){
  if(demand>cap&&rpm<requested&&s.ratio>=3)return ask('Réduire la charge','machines')
  return ask('Régler la vitesse')
 }
 if(i===19&&s.offset)return ask('Aligner les secteurs','sync')
 return {value,target,unit,energy,ready:value>=target}
}
export function advance(s){
 if(!status(s).ready||s.step===26)return false
 if(s.step===13)s.charge-=180
 s.step++;s.work=0
 if(s.step===15)s.on[2]=true
 if(s.step===18)s.on[3]=true
 if(s.step===25)s.on[4]=true
 if(s.step===18)s.on[2]=false
 if(s.step===24){s.on[3]=s.on[2]=false;s.route=0}
 return true
}
export function tick(s,dt){
 const p=stats(s),i=s.step
 s.rpm+=(p.rpm-s.rpm)*(1-Math.exp(-dt*2))
 const turns=s.rpm*dt/60,prev=s.turn
 s.turn+=turns
 if(!i)return
 s.charge=Math.max(0,Math.min(1200,s.charge+(p.watts-(p.lit?2:0))*dt))
 installed(s).forEach((v,j)=>{if(v&&s.on[j]&&(j!==1||p.torque>=(i===12?18:14)))s.spin[j]+=turns})
 const a=status(s)
 if(a.hint||a.energy||!a.target||Math.abs(p.rpm-s.rpm)>.5)return
 let n=turns
 if(i===8||i===9)n=dt
 if(i===19)n=Math.floor(s.turn)-Math.floor(prev)
 if(i===15||i===16)n=turns*2
 if(i>=21&&i<=23){
  n=Math.min(24*dt,s.charge,a.target-s.work)
  s.charge-=n
 }
 s.work=Math.min(a.target,s.work+n)
}
