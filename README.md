# INFINITUM · Industrie V3.6

**[Ouvrir Industrie](https://madec01.github.io/infinitum/)**

Après 147 ans de silence, ta première foreuse fait vibrer l’établi. L’enjeu est de transformer le minerai en machines et de choisir les quartiers à faire revivre.
Le bouton **?** reprend la visite guidée ou ouvre le carnet. Le premier parcours va du démarrage du moteur à la réparation du pont puis au premier module. Le pont ouvre un second parcours facultatif pour éclairer la galerie avec une turbine, une dynamo et une lampe. Les découvertes et les préférences du guide sont enregistrées séparément des parties.


- **Construire.** Glisse une miniature sur le plateau puis tire une liaison d’un moyeu à l’autre. Une pression sur la miniature permet la pose en série. Les étoiles de l’inventaire personnalisent la barre. Le moteur, les engrenages et les sorties se commandent directement. Le cadrage reste manuel.
- **Produire.** Les convoyeurs alimentent la réserve commune à l’arrivée des colis. Touche les stocks pour connaître les recettes, les débits nets et les seuils protégés. La flèche ouvre les investissements. Un démontage rend l’équipement disponible. Le kit initial peut toujours être réutilisé.
- **Comprendre.** Le bouton Calques passe des arbres au courant puis aux flux de matières. Une roue double associe deux étages sur le même axe. Les engrenages d’un même étage totalisant 60 dents s’entraînent automatiquement. Les projections simulent trois secondes sur une copie.
- **Automatiser.** Dans Bilan, les automates se débloquent avec le pont ou le premier module. Chaque site peut utiliser 32 règles, deux conditions par règle, un délai et quatre étapes de séquence. Cinq plans conservent les montages et les règles locales qui ciblent une pièce. La copie consomme du matériel et part sans charge électrique.
- **Agrandir.** Touche INFINITUM pour ouvrir une annexe ou dupliquer un site. Chaque extension ajoute 42 socles. Les ateliers continuent à produire en parallèle, chacun avec ses moteurs et son réseau électrique. Les convoyeurs vers la réserve commune ont un temps de trajet qui dépend du site. La carte défilante de la cité comporte huit quartiers en plus des neuf chantiers. Cinq quartiers restaurés donnent accès aux lignes régionales.
- **Installer.** Ouvre le lien direct dans Chrome sur Android, attends le premier chargement, puis choisis Installer l’application dans le menu. Le mode Économie se trouve dans les réglages. Les données restent sur ce navigateur. Les trois variantes Industrie sont séparées des anciennes parties. La reprise de la partie principale simule au maximum 30 minutes d’absence si des règles sont en service. Les variantes restent des instantanés.

## Ambiance sonore

Dans **Réglages → Musique et sons**, règle séparément le piano, les ambiances, les machines et les commandes. Le bouton du haut coupe ou réactive tout le son. Deux enregistrements de piano alternent automatiquement. Les [sources CC0](AUDIO.md) sont incluses dans le jeu hors ligne.

## Développement

`npm test` lance les tests du jeu. `node scripts/endurance.js` joue trois architectures pendant trois heures simulées chacune, avec sauvegarde et reprise toutes les dix minutes. Le script contrôle le bilan de matières et d’électricité. `npm run build` assemble le site dans `dist`. Pour un essai local, exécuter `python3 -m http.server 8000 --directory dist` et ouvrir `http://localhost:8000/`.

Après compilation, `python3 tests/guide.py` joue les deux parcours en portrait avec Chromium et Playwright. Une URL passée en argument permet de tester le site publié.

Le code Industrie est isolé dans `industrie/`. Les modèles animés de production et le niveau de détail économique se régénèrent avec Blender via `models/industrie.py` puis `models/economy.py`. Le catalogue est rendu à partir des modèles chargés.

## Mises à jour

Seule la version actuelle est publiée. Les anciennes adresses redirigent vers [le jeu](https://madec01.github.io/infinitum/). Les anciennes sauvegardes restent sur l’appareil.

Si l’ancien sélecteur reste affiché, ouvre [Actualiser INFINITUM](https://madec01.github.io/infinitum/reforge.html) en ligne sur le même navigateur. Ce lien contourne la page d’accueil conservée par l’ancien cache. Le téléchargement complet précède le remplacement du cache. Les sauvegardes locales sont conservées.

Après compilation, `python3 tests/migration.py` vérifie le passage depuis le dernier menu historique, avec et sans le lien d’actualisation, puis les raccourcis hors connexion. Ce test nécessite l’historique Git de gh-pages.

Le jeu recherche une mise à jour au lancement, au retour au premier plan, à la reconnexion et toutes les 30 minutes en jeu. Une fois la nouvelle version téléchargée, touche la bannière ou utilise **Réglages → Mettre à jour**. La partie est sauvegardée avant le rechargement. Sans réseau, la dernière version installée reste disponible.
