# ARISE — L’Éveil

> Tu es le seul à voir cette fenêtre.  
> Tu acceptes de devenir un **[Joueur]** ?

[Ouvrir ARISE](https://nxaceonly-ctrl.github.io/elyx-arise/)

Une aventure de chasseur en français, inspirée de *Solo Leveling*. Les personnages, les décors et les sons sont propres à ce projet de fan.

## Jouer

- Change ton pseudo et répartis tes points dans **Statut**.
- Adapte les quatre **Quêtes** à ta journée avec le crayon. Pense à récupérer ton coffre avant minuit.
- Dans les **Donjons**, retiens les runes et reproduis leur ordre avec le clavier (1 à 4) ou l’écran tactile.
- Extrais les **Ombres** des gardiens et renforce-les avec tes cristaux.

Le logo relance l’animation d’ouverture. Les paramètres permettent de régler le son et les animations.

## Retrouver sa partie

Ta progression est enregistrée dans le navigateur, pour l’adresse que tu utilises. Pour changer d’appareil ou de site, choisis **Paramètres → Exporter** puis **Importer** sur l’autre appareil. Garde le fichier de sauvegarde sur ton appareil.

## Développement

Le site fonctionne en HTML, CSS et JavaScript, sans dépendance à installer. Pour le tester, ouvre `index.html` ou lance `python3 -m http.server 8080` à la racine du dépôt.

- `index.html`, `style.css` et `system.js` gèrent la scène d’ouverture et les sauvegardes.
- `player.js` et `player.css` gèrent les écrans du joueur et la progression.
- `audio.js` synthétise l’ambiance et les sons avec Web Audio.
- `assets/` contient les illustrations, les icônes et les licences des polices DM Sans et Space Grotesk.
