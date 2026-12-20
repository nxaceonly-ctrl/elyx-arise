# ARISE — L’Éveil

> Tu es le seul à voir cette fenêtre.
> Tu acceptes de devenir un **[Joueur]** ?

[Ouvrir ARISE](https://nxaceonly-ctrl.github.io/elyx-arise/)

Une aventure en français inspirée de *Solo Leveling*, avec ses propres personnages, décors et sons. Au premier **Oui**, choisis ton pseudo. Tu pourras le modifier dans **Statut**.

## Dans la guilde

Yuna cache des biscuits dans sa cape. Kaël parie sur à peu près tout. Nyx préfère les trains de nuit. Ouvre **Discuter**, choisis un personnage et écris-lui. Tu peux aussi toucher une suggestion pour l’envoyer. **Autres idées** change les sujets sans rien envoyer.

Au premier lancement, **IA directe** est prête sans inscription ni modèle à télécharger. Elle passe par [AI Horde](https://aihorde.net/), un réseau de machines bénévoles. Les personnes qui hébergent ces machines peuvent lire les messages qu’elles traitent. Évite les infos privées.

- Le jeu contacte AI Horde uniquement quand tu envoies un message. Il demande la liste des modèles disponibles et en propose jusqu’à cinq au réseau pour obtenir une réponse.
- Le service reçoit ton message et jusqu’à cinq échanges récents de ce mode avec le même personnage. Si tu parles du jeu, il peut aussi recevoir ta progression. Ton pseudo de profil et tes anciennes conversations locales restent sur ton appareil.
- Les réponses peuvent prendre plus d’une minute. Tu peux arrêter la demande. Ton texte reste dans le champ et le jeu ne le renvoie pas automatiquement.
- La qualité dépend du modèle disponible. Les personnages sont fictifs et l’IA peut se tromper.

### Changer de mode

Le bouton près du nom du personnage permet de choisir une autre façon de discuter. Chaque service a sa propre mémoire. En cas d’erreur, le jeu conserve ton brouillon et attend ton choix avant de le renvoyer.

- **OVHcloud** offre un deuxième accès anonyme sans téléchargement, avec des [limites de fréquence](https://docs.ovhcloud.com/fr/guides/public-cloud/ai-machine-learning/ai-endpoints-capabilities). Seuls le message, les échanges récents de ce mode pour ce personnage et, si nécessaire, la progression sont envoyés. Un délai imposé par le service s’affiche avant de pouvoir réessayer.
- **Aventure** propose des histoires à choix et des énigmes écrites à l’avance, hors ligne.
- **IA locale** utilise [LFM2.5 1.2B](https://huggingface.co/LiquidAI/LFM2.5-1.2B-Instruct-GGUF) sur ton appareil avec [wllama](https://github.com/ngxson/wllama). C’est le seul mode qui télécharge un modèle, environ 750 Mo depuis jsDelivr et Hugging Face. Le navigateur essaie de le conserver. Les messages restent sur ton appareil.
- **OpenRouter** reste disponible si tu veux connecter ton compte. Ce service et son fournisseur de modèle reçoivent le pseudo, le message, les échanges récents de ce mode et, si nécessaire, la progression. Le jeu utilise [openrouter/free](https://openrouter.ai/openrouter/free) selon la disponibilité. La clé temporaire reste en mémoire jusqu’au rechargement. Tu peux la [révoquer dans OpenRouter](https://openrouter.ai/settings/keys).

## Le jeu

- Dans **Jouer**, la Tour sans fin alterne six types d’épreuves. Tous les cinq étages, un boss te demande de briser trois sceaux. Chaque étage franchi est enregistré.
- Défie Noctis aux douze pierres, trouve la rune intruse ou entre dans les trois donjons. Recrute les gardiens vaincus dans **Ombres** et renforce-les avec tes cristaux.
- **Quêtes** propose quatre défis quotidiens parmi dix. Les bonus d’XP sont automatiques. Pense à ouvrir ton coffre avant minuit.

Tu gagnes un niveau tous les 100 XP et trois points d’attributs par niveau. Le rang monte tous les deux niveaux, de E à S puis S+1, S+2 et ainsi de suite. Les 20 premiers messages différents de la journée rapportent chacun 5 XP. Tu peux continuer à discuter après ce bonus.

## Retrouver sa partie

Ton navigateur conserve la progression et les 31 dernières répliques de chaque fil. Le jeu reprend les anciennes sauvegardes. Effacer une conversation garde ton XP. Pour changer d’appareil, utilise **Paramètres → Exporter**, puis **Importer** sur l’autre appareil. Garde le fichier pour toi, il contient aussi tes messages.

## Développement

Le site statique se déploie à la racine de la branche `main` sur GitHub Pages. Pour un essai local, lance `python3 -m http.server 8080` puis ouvre [localhost](http://localhost:8080/). Utilise HTTPS ou localhost pour les fonctions IA. Aucun secret à enregistrer dans le dépôt.

- `index.html`, `system.js` et `audio.js` gèrent l’ouverture, la sauvegarde et le son.
- `player.js`, `arcade.js` et `tower.js` gèrent la progression et les épreuves.
- `guild.js`, `topics.js` et `dialogues.js` gèrent les conversations et les aventures.
- `personas.js`, `voices.js` et `local-model.js` gèrent les personnages, la connexion facultative et le modèle local.
- `ink.css` et `insignia.js` définissent le thème et les icônes. Les polices et leurs licences se trouvent dans `assets/`.
