# INFINITUM · Industrie V3.3

**[Ouvrir Industrie](https://madec01.github.io/infinitum/industrie.html)** · [Atelier libre V3](https://madec01.github.io/infinitum/libre.html) · [Campagne V2.2](https://madec01.github.io/infinitum/)

Après 147 ans de silence, ta première foreuse fait vibrer l’établi. L’enjeu est de transformer le minerai en machines et de choisir les quartiers à faire revivre.

- **Construire.** Glisse une miniature sur le plateau puis tire une liaison d’un moyeu à l’autre. Une pression sur la miniature permet la pose en série. Les étoiles de l’inventaire personnalisent la barre. Le moteur, les engrenages et les sorties se commandent directement. Le cadrage reste manuel.
- **Produire.** Les convoyeurs alimentent la réserve commune à l’arrivée des colis. Touche les stocks pour connaître les recettes, les débits nets et les seuils protégés. La flèche ouvre les investissements. Un démontage rend l’équipement disponible. Le kit initial peut toujours être réutilisé.
- **Comprendre.** Le bouton Calques passe des arbres au courant puis aux flux de matières. Une roue double associe deux étages sur le même axe. Les engrenages d’un même étage totalisant 60 dents s’entraînent automatiquement. Les projections simulent trois secondes sur une copie.
- **Automatiser.** Dans Bilan, les automates se débloquent avec le pont ou le premier module. Chaque site peut utiliser 32 règles, deux conditions par règle, un délai et quatre étapes de séquence. Cinq plans conservent les montages et les règles locales qui ciblent une pièce. La copie consomme du matériel et part sans charge électrique.
- **Agrandir.** Touche INFINITUM pour ouvrir une annexe ou dupliquer un site. Chaque extension ajoute 42 socles. Les ateliers continuent à produire en parallèle, chacun avec ses moteurs et son réseau électrique. Les convoyeurs vers la réserve commune ont un temps de trajet qui dépend du site. La carte défilante de la cité comporte huit quartiers en plus des neuf chantiers. Cinq quartiers restaurés donnent accès aux lignes régionales.
- **Installer.** Ouvre le lien direct dans Chrome sur Android, attends le premier chargement, puis choisis Installer l’application dans le menu. Le mode Économie se trouve dans les réglages. Les données restent sur ce navigateur. Les trois variantes Industrie sont séparées des anciennes parties. La reprise de la partie principale simule au maximum 30 minutes d’absence si des règles sont en service. Les variantes restent des instantanés.

## Développement

`npm test` lance les tests de toutes les versions. `node scripts/endurance.js` joue trois architectures pendant trois heures simulées chacune, avec sauvegarde et reprise toutes les dix minutes. Le script contrôle le bilan de matières et d’électricité. `npm run build` assemble le site dans `dist`. Pour un essai local, exécuter `python3 -m http.server 8000 --directory dist` et ouvrir `http://localhost:8000/industrie.html`.

Le code Industrie est isolé dans `industrie/`. Les modèles animés de production et le niveau de détail économique se régénèrent avec Blender via `models/industrie.py` puis `models/economy.py`. Le catalogue est rendu à partir des modèles chargés.

---

# INFINITUM · Atelier libre V3

[Jouer à l’atelier libre](https://madec01.github.io/infinitum/libre.html) · [Campagne V2.2](https://madec01.github.io/infinitum/) · [Grande Forge V1.2](https://madec01.github.io/infinitum/forge.html) · [Classique](https://madec01.github.io/infinitum/classique.html)

La cité s’est tue il y a 147 ans. Ton établi de 42 socles dessert trois chantiers simultanés. Choisis leur ordre de restauration. Deux séries de commandes supplémentaires réutilisent ensuite le même atelier. L’atelier libre est un prototype distinct. Son installation, ses sauvegardes et ses trois variantes sont indépendantes de la campagne.

### Construire

- Touche le nom d’un chantier pour lire sa commande ou livrer son stock. Le bilan permet de passer à la série suivante.
- Touche un socle vide pour essayer une pièce. Valide ou touche le même socle une seconde fois. Une pression longue permet de déplacer une machine. Dans **Modifier**, tu peux la remplacer, la pivoter ou la démonter. Déplacer ou démonter une pièce libère ses liaisons manuelles.
- Touche un moteur pour manœuvrer la vanne ou glisse horizontalement sur la roue rouge pour ajuster le régime. Touche un embrayage ou un interrupteur pour l’ouvrir ou le fermer. Le bouton central commande toutes les sources.
- Choisis **Relier**, une liaison et deux pièces. Les axes et courroies visibles se terminent dans les moyeux. Les câbles représentent chacun un aller et un retour. Leurs pointillés montrent la circulation du courant. Une lampe ou un treuil peut recevoir la priorité.
- Pince ou utilise la molette pour zoomer. Glisse pour tourner en vue d’ensemble et déplacer en gros plan. Le viseur recentre. L’œil permet d’observer la machine seule.
- **Annuler** restaure le montage et sa production au moment de la modification précédente, sur 35 opérations par session. Les variantes des réglages conservent le montage et les stocks entre les sessions.

### Modèle du prototype

Les roues en contact ont un module de 1,8 et un entraxe de 54. Deux roues voisines totalisant 60 dents s’engrènent automatiquement. Les autres transmissions fonctionnent à rapport unitaire. Les branches mécaniques doivent former des arbres sans croisement avec une seule source par arbre. La vanne donne un régime à vide. Les pertes, les charges et le rapport de transmission déterminent le régime sous charge. Le couple affiché est le couple disponible au régime demandé après les autres branches. Le volant utilise le surplus de puissance pour alimenter sa réserve d’inertie.

Chaque îlot électrique produit, alimente les consommateurs prioritaires puis charge les réserves. Les batteries compensent un déficit dans la limite de leur capacité et de leur puissance. Sans régulateur, une dynamo continue à travailler lorsque la batterie est pleine. Le régulateur réduit son effort avec deux seuils de charge et déclenche les livraisons automatiques. Le modèle ne simule ni tension ni résistance. La sortie des presses rejoint un convoyeur commun par une goulotte sous le plateau. L’atelier simule la production lorsque la page est active. Aucun gain hors connexion pendant la fermeture du jeu.

La restauration visible comprend les éclairages, les fumées et le retour du dirigeable. La cité complète et une campagne V3 restent en dehors de ce prototype.

### Développement

- `npm test` exécute les tests Node, dont les architectures alternatives et le scénario autonome sur quinze minutes simulées.
- `npm run build` construit le dossier statique et le cache hors connexion. Servir ce dossier en HTTPS ou en local, par exemple avec `python -m http.server 8080 -d dist`, puis ouvrir `/libre.html`.
- Avec Chromium et Playwright Python disponibles, lancer `python tests/libre.py http://localhost:8080/libre.html` pour vérifier dans un profil isolé le manifeste, les gestes tactiles, les collisions et la reprise hors ligne. Un second argument permet de choisir un dossier existant pour les captures. Ce test utilise une émulation de téléphone.
- Les données sont dans `parts.js`. Les réseaux sont dans `mechanical.js` et `electric.js`. La production et les modifications sont dans `atelier.js`. La persistance, la 3D, les entrées et l’interface sont dans `atelier-save.js`, `atelier-scene.js`, `inputs.js` et `libre.js`.
- Blender 4.3 régénère le plateau et les modules avec `blender -b -P models/libre.py`, puis les variantes allégées avec `blender -b -P models/mobile.py`. Les GLB livrés sont déjà prêts à jouer. La musique originale de la V2 est réutilisée.

---

# INFINITUM · La dernière mécanique 2.2

[Jouer à la campagne](https://madec01.github.io/infinitum/) · [Ouvrir la Grande Forge](https://madec01.github.io/infinitum/forge.html)

**Caméra** — Pince le plateau ou utilise la molette pour zoomer autour du point visé. Glisse pour tourner en vue d’ensemble ou pour déplacer le plateau agrandi. « Tout voir » recadre le plateau. « Vue libre » masque les instruments et les objectifs. Au clavier, utilise +, −, 0 et Échap.

Une campagne de neuf chapitres sur un établi 3D. Chaque machine arrive avec son propre objectif. Le moteur, les pignons et la dynamo s’apprennent séparément.

Dans **Circuit**, touche deux bornes pour tirer un câble. Touche une borne connectée pour le retirer. Le tableau refuse les inversions. Les deux fils de charge alimentent la batterie de 1 200 J. L’éclairage demande un interrupteur fermé et consomme 2 W. Le poste de distribution dessert un quartier à la fois, jusqu’à 24 J par seconde si les conditions mécaniques sont réunies. Ces circuits guidés utilisent un modèle simplifié, sans simulation de tension ni de résistance.

Au premier lancement après la V2.0, choisis de reprendre ta partie ou de découvrir le nouveau parcours. La sauvegarde 2.0 reste disponible dans Réglages sur le même navigateur.

Le journal conserve les indices et la vue Cité suit la remise en service des quartiers. Le rapport des pignons règle la vitesse et le couple. Débraye les branches inutiles dans Machines pour tenir le régime demandé. Les automates peuvent ensuite isoler les branches utiles depuis Pignons.

La partie V2 utilise une sauvegarde locale distincte. La simulation tourne pendant le jeu. Les trois versions sont disponibles hors connexion après la mise en cache initiale. La verrière et la cité sont un décor fixe créé avec ImageGen. Les machines sont des modèles Blender animés, avec des lumières et des effets superposés en temps réel. Régénère les accessoires de la campagne avec `blender -b -P models/reveil.py` sous Blender 4.3.

La musique originale [La Veille](veille.mp3) est publiée sous [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Voir [les notes audio](AUDIO.md).

## Version précédente

# INFINITUM · La Grande Forge 1.2

Jeu industriel incrémental de MaDeC Games. [Jouer sur GitHub Pages](https://madec01.github.io/infinitum/).

La fonderie démarre automatiquement. À chaque rencontre entre le minerai et le creuset, deux lingots tombent en stock. Achète la première accélération avec trois lingots. Touche ensuite un emplacement à droite ou la commande Construire pour installer une presse. Touche les engrenages pour changer de rapport ou ajouter des secteurs.

Le compteur de puissance indique la demande et la capacité en kW. Une surcharge ralentit uniquement l’atelier concerné. Le moteur, les multiplicateurs de transmission, le refroidissement, le débrayage et le turbo permettent de retrouver du débit. Le bouton aux deux losanges change l’inclinaison de la caméra. Pince ou utilise + et − pour zoomer, glisse pour déplacer la vue.

## Développement industriel

- La fonderie alimente la câblerie, la distillerie, la centrale et l’atelier robotique. La carte permet de choisir leurs emplacements. Chaque pôle dessert un convoyeur et possède sa propre motorisation.
- Trois contacts simultanés sur une transmission déclenchent cinq secondes de résonance. Le turbo dure huit secondes et se recharge en quarante. La turbine récupère la chaleur à 45 °C, la centrifugeuse sépare les cristaux à 40 tr/min.
- Chaque grand chantier demande quatre livraisons. Quand la priorité aux chantiers est active, les consommateurs automatiques laissent en stock le coût de la livraison suivante. Chaque achat manuel reste possible.
- Le dirigeable ouvre la compression. La forge stellaire consomme les produits du complexe initial. Les ateliers d’origine restent accessibles depuis la carte. Une simulation unique sert les deux échelles.
- Dans Réglages, la démo isolée démarre avec cinq ateliers. Touche Compresser l’usine et choisis un emplacement. Quitte la démo pour reprendre ta propre partie.
- Le mode Classique conserve l’ancienne partie à anneaux sous son identifiant de sauvegarde initial. La partie 3D démarre séparément. La progression hors ligne est limitée à 24 heures par absence.

## Exécuter et vérifier

Node.js 22 ou 24 suffit pour le build. Le jeu fonctionne en WebGL 2. Les exports Blender et le moteur Three.js sont livrés localement.

```sh
npm test
npm run build
python3 -m http.server 3123 --directory dist
```

Ouvrir http://localhost:3123/. Le cache nécessite HTTPS ou localhost. Une fois « Prêt hors connexion » affiché dans Réglages, utiliser le menu de Chrome sur Android puis Ajouter à l’écran d’accueil et Installer. Les sauvegardes restent liées au navigateur et au domaine. Après une mise à jour, les anciens clients peuvent sélectionner « Sauvegarder et mettre à jour » dans Réglages.

Les tests Node couvrent les contacts, les vitesses extrêmes, la surcharge, les stocks, les convoyeurs, la compression, la priorité des chantiers, le parcours jusqu’à la sphère de Dyson et les règles classiques. Le script tests/mobile.py est réservé au mode Classique. Les tests navigateur requièrent Playwright Python et Chromium. Le workflow Pages vérifie main puis publie dist à la racine de gh-pages.

## Sources 3D et animations

Le répertoire models contient les scènes Blender 4.3, les scripts Python, les GLB complets et les versions pour les vues distantes. Le plateau, les pièces, les machines, les hélices, les pistons, les portes et les engrenages sont modélisés dans Blender. La phase de la simulation pilote les clips glTF via AnimationMixer. Les convoyeurs, la vapeur, les étincelles, les changements d’échelle et les commandes de caméra sont pilotés par le navigateur. Le fond de l’aciérie est un rendu fixe Blender Cycles. Les matériaux et l’usure sont calculés dans finish.js.

Pour régénérer depuis la racine avec Blender 4.3.2, garder foundry.py à côté de shops.py.

```sh
for model in gear pinions deck engine foundry shops airship mill distance
do
  blender -b -t 3 -P "models/$model.py"
done
npm run build
```

Le rendu du hall peut prendre plusieurs minutes. Le programme utilise les modèles détaillés sur le pôle sélectionné et les exports simplifiés à distance. Le cache PWA est versionné par le contenu des fichiers.

## Crédits et licences

Modèles, graphismes, code de jeu et bande-son créés pour MaDeC Games avec Codex et Sound. Voir AUDIO.md pour la musique et les bruitages. Hormis le titre CC0 La Veille, tous droits réservés sur les éléments originaux dans les limites prévues par la loi. Utilisation personnelle du jeu autorisée. Three.js 0.180.0 et son chargeur GLTFLoader sont fournis sous licence MIT, reproduite dans vendor/THREE-LICENSE.txt. Pour régénérer le paquet navigateur avec three@0.180.0 et esbuild@0.25.10 installés localement, exécuter `npx esbuild three-entry.js --bundle --minify --format=esm --outfile=vendor/three.js`.

## Transmission par pignons

Touche les deux pignons devant le moteur ou le bouton Pignons. Compare les cinq montages avant de valider. Chaque atelier garde son réglage. Le premier nombre désigne le pignon moteur, le second celui de sortie. Les paires ont toutes 60 dents au total pour conserver le même entraxe.

Le régime de sortie vaut le régime moteur multiplié par le rapport des dentures. La simulation suppose un rendement de 96 %. À régime moteur nominal, le couple disponible en sortie est multiplié par 0,96 divisé par le rapport. La puissance transmise reste limitée par le moteur. En surcharge, la transmission patine, le régime réel diminue et la température monte. Les valeurs sont une approximation de jeu. Le changement de rapport conserve la phase des roues productrices.
