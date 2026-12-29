# La dernière mécanique · V2

**La Veille** accompagne le réveil de la cité. Composition instrumentale originale créée avec Sound (OpenAI) pour ce jeu. Le fichier `veille.mp3` est dédié au domaine public selon [CC0 1.0 universel](https://creativecommons.org/publicdomain/zero/1.0/legalcode.fr), dans la limite des droits détenus, sans obligation d’attribution. Cette mention concerne uniquement cette musique. Elle ne s’étend ni aux bruitages ni à la V1.

Le montage stéréo dure 61 secondes. Les trois premières secondes de la prise de 64 secondes sont fondues sur les trois dernières avec deux courbes de type qsin. Le gain est relevé de 6 dB avant encodage MP3. Le filtre s’ouvre lors du premier éclairage. Le cliquetis suit les tours, les coups suivent le piston de la presse et un souffle ponctue trois révolutions. Les curseurs Musique et Mécanismes sont indépendants.

# Son d’INFINITUM

**L’Échappement** — musique instrumentale originale créée pour INFINITUM avec Sound (OpenAI). Le balancier bat à environ 60 pulsations par minute. La nappe grave cède progressivement la place au célesta et aux cordes pincées. La piste suit une boucle de 51 secondes. Le filtre laisse passer davantage d’aigus quand le moteur démarre, puis les atténue à l’échelle de l’usine mère.

Le fichier local `atelier.mp3` est le master de diffusion. Pour reconstruire le montage à partir de la prise stéréo originale de 54 s, utiliser FFmpeg avec libmp3lame. La prise de travail reste en dehors du dépôt.

```sh
ffmpeg -i prise.wav -i prise.wav -filter_complex \
"[0:a]atrim=start=2.4:end=53.4,asetpts=PTS-STARTPTS[c];[1:a]atrim=start=0.4:end=2.4,asetpts=PTS-STARTPTS[d];[c][d]acrossfade=d=2:c1=qsin:c2=qsin,volume=4dB" \
-codec:a libmp3lame -q:a 2 atelier.mp3
```

**Bruitages** — générés dans `audio.js` par Web Audio. Les cliquets, coups, souffles, signaux d’achat, erreurs et remontées d’échelle associent des résonances amorties et du bruit filtré. Les événements rapprochés sont regroupés et le mélange accepte au plus quatorze voix d’effets simultanées. La machine mère remplace le détail des frappes par une pulsation grave. Aucun échantillon sonore externe.

La musique et le code des bruitages sont distribués avec le jeu selon les conditions de sa licence, dans la limite des droits applicables.
