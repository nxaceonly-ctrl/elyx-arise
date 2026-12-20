# ARISE — L’Éveil

> Tu es le seul à voir cette fenêtre.
> Tu acceptes de devenir un **[Joueur]** ?

[Ouvrir ARISE](https://nxaceonly-ctrl.github.io/elyx-arise/)

Une aventure en français inspirée de *Solo Leveling*, avec ses propres personnages, décors et sons. Au premier **Oui**, choisis ton pseudo. Tu pourras le modifier dans **Statut**.

## Dans la guilde

Yuna cache des biscuits dans sa cape. Kaël parie sur à peu près tout. Nyx préfère les trains de nuit. Dans **Discuter**, choisis un personnage, puis **Activer l’IA**. Tu peux aussi écrire directement ton message pour faire apparaître le choix du mode.

- **IA locale** fait tourner [LFM2.5 1.2B](https://huggingface.co/LiquidAI/LFM2.5-1.2B-Instruct-GGUF) sur ton appareil avec [wllama](https://github.com/ngxson/wllama). Le navigateur télécharge le moteur depuis jsDelivr et les poids depuis Hugging Face, environ 750 Mo au total. Il tente de conserver le modèle si le stockage le permet. Sur processeur, la première réponse peut prendre plusieurs minutes. Les messages restent sur ton appareil.
- **IA en ligne** demande de connecter ton compte OpenRouter. Après la connexion, tu choisis quoi envoyer. Un clic sur une suggestion l’envoie. OpenRouter et le fournisseur du modèle reçoivent le pseudo, le message, les échanges récents en ligne avec ce personnage et, si nécessaire, les infos de jeu. Le jeu utilise [openrouter/free](https://openrouter.ai/openrouter/free), selon les quotas et la disponibilité. Il demande une clé temporaire, la garde en mémoire et l’oublie quand tu te déconnectes ou recharges la page. Tu peux la [révoquer dans OpenRouter](https://openrouter.ai/settings/keys).
- **Aventure** ouvre des histoires à choix et des énigmes, sans compte ni modèle à télécharger. Ces répliques sont écrites à l’avance.

Les personnages ont chacun leur fil et leurs propres suggestions. **Autres idées** change les sujets proposés. L’IA s’appuie sur les derniers échanges et peut se tromper. Évite de partager des informations privées.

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
