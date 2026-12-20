# ARISE — L’Éveil

> Tu es le seul à voir cette fenêtre.  
> Tu acceptes de devenir un **[Joueur]** ?

[Ouvrir ARISE](https://nxaceonly-ctrl.github.io/elyx-arise/)

Une aventure de chasseur en français, inspirée de *Solo Leveling*. Les personnages, les décors et les sons sont propres à ce projet de fan.

## Entrer dans la guilde

Au premier **Oui**, choisis ton pseudo. Tu peux ensuite le modifier depuis **Statut**. Si ta partie utilisait le pseudo par défaut de la première version, le Système te le redemandera une fois. Tu gardes tes niveaux, tes points d’attributs, tes cristaux et tes Ombres.

- **Jouer** ouvre la salle de jeu. Défie Noctis aux 12 pierres, repère la rune intruse ou reproduis une suite de runes dans les donjons.
- **Discuter** te permet de parler à Yuna, Kaël et Nyx. Écris ton message ou choisis une réplique. Les trois aventures ont chacune six fins. Demande à Nyx de te poser une énigme.
- **Quêtes** suit les quatre défis du jour. Le bonus d’XP est automatique. Pense à ouvrir ton coffre avant minuit.
- **Ombres** permet de recruter les gardiens vaincus et de les renforcer avec tes cristaux.

Tu gagnes un niveau tous les 100 XP et trois points d’attributs par niveau. Le rang passe de E à D, C, B, A et S tous les deux niveaux. Une victoire en mini-jeu rapporte au moins 35 XP, une défaite 10 XP. Les 20 premiers messages différents de la journée rapportent chacun 5 XP. Les discussions restent ouvertes une fois ce bonus épuisé.

## Retrouver sa partie

Ta progression et tes conversations restent dans ton navigateur, à l’adresse où tu joues. Les personnages suivent des dialogues écrits à l’avance et réagissent à des mots-clés. Le jeu garde les 31 dernières répliques par personnage et les choix de l’aventure en cours. Tu peux effacer une conversation sans perdre ton XP.

Pour changer d’appareil, choisis **Paramètres → Exporter** puis **Importer** sur l’autre appareil. Garde le fichier pour toi, il contient aussi tes messages.

## Développement

Le site fonctionne en HTML, CSS et JavaScript, sans dépendance à installer. Pour le tester, ouvre `index.html` ou lance `python3 -m http.server 8080` à la racine du dépôt.

- `index.html`, `style.css` et `system.js` gèrent la scène d’ouverture et les sauvegardes.
- `player.js` et `player.css` gèrent les écrans du joueur et la progression.
- `arcade.js` et `arcade.css` contiennent les deux mini-jeux.
- `guild.js`, `guild.webp` et `dialogues.js` gèrent les personnages, leurs dialogues et les énigmes.
- `audio.js` synthétise l’ambiance et les sons avec Web Audio.
- `assets/` contient les illustrations, les icônes et les licences des polices DM Sans et Space Grotesk.
