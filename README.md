# INFINITUM · 1.0.0

Un jeu d’automatisation en français de MaDeC Games. Tournez le fer sous la pointe, forgez un lingot puis maintenez le bouton. Dix lingots lancent le moteur. Dans **Progrès → Essayer la compression en démo**, confirmez la transformation et touchez + pour revenir à l’usine fille. Quittez la démo via Réglages.

## Lancer

Node.js 22 ou 24 et Python 3 suffisent. Aucun paquet JavaScript externe.

```sh
npm test
npm run build
python3 -m http.server 3123 --directory dist
```

Ouvrez http://localhost:3123/. Le cache nécessite HTTPS ou localhost. Une fois « Prêt hors connexion » affiché dans Réglages, Chrome Android propose l’installation dans son menu ou dans Réglages selon le navigateur. Les sauvegardes restent dans le profil et sur le domaine utilisés. Le cache de la prochaine version est préparé avant activation dans Réglages.

Le dossier dist est entièrement statique et accepte un sous-répertoire. GitHub Pages sert la racine de gh-pages. Le workflow teste main, copie dist dans cette branche et demande sa publication.

## Production

- Une rotation manuelle vaut un quart de tour. Le premier moteur avance toutes les deux secondes. Touchez les emplacements libres pour ajouter des gisements. Faites glisser, vérifiez la prévision puis appliquez le changement.
- Dans Atelier, réglez vitesse et direction et couplez les couronnes. Pour produire des planches, mettez une scie en face du bois. Quatre planches permettent de passer à 1 000 unités. Le charbon et le générateur maintiennent l’alimentation. La manivelle est indépendante.
- Pour une première compression, utilisez trois couples fer/four et un couple charbon/générateur. Laissez une presse fixe au nord, activez la recherche et accumulez 600 plaques et 30 points. La mère puise directement dans le stock partagé. Le bouton − remonte à la mère après réouverture.
- Essais compare les passages exacts en 48 secondes. Stocks permet de suivre le trajet. Le débit net exclut les achats et tient compte des consommations des machines. Les 60 premières secondes affichent les flux déjà réalisés.
- Le calcul utilise les dates des passages en millisecondes et le banc utilise des tiers de seconde. La reprise est limitée à 24 heures par absence. Un verrou Web Locks réserve la sauvegarde à un seul onglet sur les navigateurs compatibles. Une copie antérieure est conservée. Le journal local garde les commandes récentes et une graine fixe.
- Les mouvements réduits désactivent les interpolations et diminuent la résolution et la fréquence de dessin. Les détails hors cadre ne sont pas calculés graphiquement. Les deux niveaux partagent une seule simulation.

## Reproduire les contrôles

Les tests Node couvrent les cadences, les bacs, la panne, les capteurs, la reprise, la compression, les bilans et une journée simulée. Pour le parcours tactile accéléré, démarrez le serveur ci-dessus puis lancez dans un autre terminal avec Playwright Python et Chromium installés.

```sh
CHROMIUM=/usr/bin/chromium python3 tests/mobile.py
```

Tests de développement sous Chromium Linux en émulation tactile 360 × 800 et 412 × 915. Vérification du démarrage hors ligne, de deux onglets et du remplacement du cache. Sur 100 images, vue mère à vitesse normale, environ 59 images/s, 95e centile à 22,9 ms. Avec horloge ×20 et six changements d’échelle sur 180 images, 39,5 images/s, 57,7 ms au 95e centile, 2,8 Mo de tas JS et environ 154 appels Canvas de dessin par image navigateur. En mode réduit, 47,8 rafraîchissements navigateur/s et 95 appels par rafraîchissement, avec dessin limité à environ 30 Hz. Mesures indicatives du cloud, hors mémoire graphique. Aucun téléphone physique testé.

## Création et droits

Le cadran, ses textures et les pictogrammes sont générés par wheel.js en Canvas 2D avec relief simulé. conveyor.js projette les volumes du convoyeur en vue orthographique. Pour régénérer les icônes, exécutez python3 icons.py après installation de Pillow et NumPy. Le logo et les symboles sont en SVG dans index.html et ui.js. La musique originale et les effets sont décrits dans AUDIO.md.

Code, graphismes et musique réalisés pour MaDeC Games avec Codex et Sound. Tous droits réservés dans la mesure permise par la loi. Utilisation personnelle du jeu autorisée. Aucune licence générale de redistribution accordée. Aucun composant tiers embarqué.
