export const names={iron:'Fer brut',wood:'Bois',coal:'Charbon',sand:'Sable',copper:'Cuivre',furnace:'Four',saw:'Scie',wiremill:'Tréfileuse',generator:'Générateur',press:'Presse',ingot:'Lingot',plate:'Plaque',glass:'Verre',wire:'Fil',plank:'Planche',energy:'Énergie',module:'Usine fille',reactor:'Réacteur',core:'Cœur',science:'Recherche'}
export const recipes={iron:['furnace','ingot'],wood:['saw','plank'],coal:['generator','energy'],sand:['furnace','glass'],copper:['wiremill','wire']}
export const upgrades={
 motor:['Moteur',{ingot:10},'Un cran toutes les 2 s sur la couronne extérieure.'],
 station:['Poste Est',{ingot:5},'Ouvre une deuxième ligne. Un passage utile coûte 1 énergie.'],
 press:['Presse',{ingot:12},'Ajoute la troisième couronne. Une presse alignée produit une plaque à la place du lingot.'],
 bin:['Bacs de stockage',{ingot:6},'Deux lingots par poste. La presse puise dans le bac de son poste.'],
 storage:['Entrepôt',{plank:4},'Passe de 100 à 1 000 unités par matière.'],
 battery:['Accumulateur',{wire:3},'Porte la réserve à 300 unités.'],
 auto:['Contrôleur',{glass:2,wire:3},'Pilote la ligne nord avec des seuils de stock.'],
 parent:['Compression',{plate:600,science:30},'La fille conserve sa cadence et ses stocks. La mère peut produire 15 cœurs/min au maximum. Chaque cœur exige 2 plaques et 3 énergies.']}
export const points=['Nord','Est','Sud','Ouest']
