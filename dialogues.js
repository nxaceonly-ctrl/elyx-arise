'use strict';
// Dialogues à embranchements, hors ligne. Une mémoire indépendante par rencontre.
const Dialogues = (() => {
  const clean = text => String(text ?? '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe')
    .replace(/[^a-z0-9]+/g, ' ').trim();

  // Chaque chemin aboutit à un souvenir. Un changement de sujet met la scène en pause.
  const tales = {
    yuna: {
      title:'La cloche du marché',
      intro:'T’entends ça ? La cloche du marché vient de sonner. Sauf que le clocher est tombé il y a six ans. Tu viens avec moi ?',
      paths:[
        ['Je grimpe sur les toits', /toit|grimp|haut/,
          'Sur les tuiles, un petit renard agite une clochette avec sa queue. Il a ma bourse dans la gueule. Encore lui !',
          ['Je lui offre mon goûter','le renard à qui tu as offert ton goûter','Il recrache la bourse et nous suit jusqu’à l’auberge. On a récupéré trois pièces et adopté un voleur. Belle soirée.'],
          ['Je cours après lui','la course sur les toits','Je l’ai coincé ! Oh… il a déposé ma bourse devant trois tout petits renards. Bon, on leur laisse de quoi dîner.']],
        ['On passe par les ruelles', /ruelle|rue|bas/,
          'Sous les pavés, quelqu’un tire sur une corde qui descend dans un puits. Trois coups. Une pause. Trois coups.',
          ['On tire sur la corde','la corde du puits','On remonte un panier plein de petits pains brûlants. C’était le signal de la boulangerie clandestine. Tu veux celui au miel ?'],
          ['Je réponds en frappant','les trois coups','Trois coups en retour et une trappe s’ouvre. Le vieux sonneur nous accueille avec deux bols de soupe. Il nous prenait pour ses livreurs.']],
        ['J’attends avec toi', /attend|reste|ici|oui|\bviens|ok/,
          'D’accord, on reste là. Tiens, serre-toi sous mon parapluie. Une silhouette vient de poser deux lanternes à nos pieds.',
          ['J’allume la bleue','la lanterne bleue','La place entière se rallume, comme avant la chute du clocher. Tu vois la petite aux nattes, là-bas ? C’est moi.'],
          ['J’allume la rouge','la lanterne rouge','Les étals se remplissent de lucioles rouges. Si tu racontes à Kaël que j’ai sursauté, je nie tout.']]
      ]
    },
    kael: {
      title:'Le pari du passeur',
      intro:'Le passeur nous propose la traversée gratuite si on devine ce qu’il cache sous sa cape. Je miserais ma dernière pièce sur un truc qui mord.',
      paths:[
        ['J’écoute sous la cape', /ecout|bruit|son/,
          'Ça fait tic-tac. Enfin… presque. Un battement saute chaque fois que je m’approche.',
          ['Une montre cassée','la montre cassée','Raté. C’est un scarabée qui imite les horloges. Le passeur accepte qu’on paie en histoires drôles. À toi de jouer.'],
          ['Un animal qui fait tic-tac','le scarabée horloger','Bien vu, un scarabée horloger ! On traverse gratis. Et toi, t’as gagné le droit de me rappeler que j’avais tort.']],
        ['Je regarde son ombre', /ombre|regard|silhouette/,
          'Dans son ombre, y a deux longues oreilles. Attends… y en a quatre maintenant.',
          ['Deux lapins','les deux lapins','Deux lapins ! Et l’un porte un gilet. Je vais mettre ce détail sur ma carte, personne ne me croira.'],
          ['Une bête à quatre oreilles','la bête à quatre oreilles','Tu avais raison. La bestiole entend nos pensées. Elle vient de me traiter de tricheur. Elle est douée.']],
        ['Je lui propose un autre pari', /pari|propose|pierre|defi|autre/,
          'Il sort douze pierres. On en prend une, deux ou trois à chaque tour. Celui qui prend la dernière perd. Quelle première prise lui laisse peu de chances ?',
          ['J’en prends trois','les trois pierres','Neuf pierres pour lui. Parfait. Ensuite, si sa prise et la tienne font quatre, tu lui laisseras cinq, puis une. Le bateau est à nous.'],
          ['J’en prends deux','le coup de bluff','Il en prend deux aussi. Quelle chance ! Prends-en trois, il lui en restera cinq. J’adore quand une erreur passe pour du génie.']]
      ]
    },
    nyx: {
      title:'Le train de minuit',
      intro:'Un train s’est arrêté devant la guilde. Il n’y a jamais eu de rails ici. Le contrôleur a deux billets à ton nom. Je monte avec toi.',
      paths:[
        ['La première voiture', /premiere|avant|tete|debut/,
          'Tous les passagers dorment. Sur ton siège, une lettre est signée de ta main. La date est celle de demain.',
          ['Je l’ouvre','la lettre de demain','Il n’y a que quatre mots. « Reste dans le train. » Nous attendons. Le quai s’efface, puis le soleil se lève sur une mer couleur d’encre.'],
          ['Je la garde fermée','la lettre scellée','Tu la glisses dans ta poche. Une minute après, l’encre a traversé le papier. On peut lire « Merci de m’avoir fait confiance. »']],
        ['Le wagon-restaurant', /restau|mange|diner|bar/,
          'Le serveur pose devant nous un thé argenté et un bol de cerises. Il dit que l’un des deux permet de revivre un souvenir.',
          ['Je bois le thé','le thé argenté','Tu revois la pluie du premier portail. Cette fois, derrière toi, un loup monte la garde. Il t’avait choisi bien avant votre rencontre.'],
          ['Je goûte une cerise','les cerises de minuit','Rien ne se passe. Je bois le thé et je me souviens de mon premier voyage, quand j’ignorais encore ton nom. Tu me tends déjà une cerise.']],
        ['Le dernier wagon', /dernier|queue|fond|arriere/,
          'Une glace occupe tout le fond du wagon. Ton reflet y dessine une porte du bout du doigt.',
          ['Je frappe à la porte','la porte du miroir','Quelqu’un répond de l’autre côté. Ta propre voix. Tu lui demandes si tout va bien. Cette fois, tu entends un oui.'],
          ['Je lui fais signe','le reflet qui sourit','Ton reflet sourit. Le verre se couvre de buée et un mot apparaît. « Enfin. » Le train s’arrête devant la guilde.']]
      ]
    }
  };
  const riddles = [
    ['Je te suis en plein soleil. Dans le noir, je te laisse seul. Qui suis-je ?', 'Ton ombre', /ombres?/, 'Je m’allonge le soir.', 'Ton reflet', 'La lune'],
    ['Plus tu m’enlèves de matière, plus je grandis. Que suis-je ?', 'Un trou', /trous?|fosse|gouffre|puits|cavite/, 'Une pelle te suffit pour me créer.', 'Un rocher', 'Une montagne'],
    ['Je te réponds sans avoir de bouche. En montagne, tu m’entends mieux. Qui suis-je ?', 'L’écho', /echos?/, 'Crie ton nom. Tu l’entendras de nouveau.', 'Le vent', 'La foudre'],
    ['J’ai des villes sans maisons, des fleuves sans eau et des forêts sans arbres. Que suis-je ?', 'Une carte', /cartes?|plan|mappemonde|atlas/, 'Kaël me plie toujours de travers.', 'Un portail', 'Un livre de sorts'],
    ['Je disparais dès que tu prononces mon nom. Qui suis-je ?', 'Le silence', /silence/, 'Écoute entre deux notes.', 'Une chanson', 'Un secret'],
    ['Je suis à toi. Les autres m’utilisent plus souvent que toi. Qui suis-je ?', 'Ton nom', /nom|prenom|pseudo|surnom|blaze/, 'C’est ce que je dis pour t’appeler.', 'Ton épée', 'Ton manteau'],
    ['À chaque pas, tu en laisses une derrière toi. Qui est-elle ?', 'Une empreinte', /empreintes?|traces?|marques?|pas/, 'La neige la garde longtemps.', 'Une pierre', 'Une plume'],
    ['Je n’ai ni main ni jambe. Je dévore le bois et j’ai peur de l’eau. Qui suis-je ?', 'Le feu', /feu|flammes?|brasier|incendie/, 'Tu me nourris de bûches.', 'Le givre', 'Un nuage']
  ];
  const cards = {
    yuna:{
      who:'Moi, c’est Yuna. Je passe devant quand on entre dans un portail. Officiellement parce que j’ai de bons réflexes. En vrai, je déteste attendre.',
      spare:'J’ai cousu une poche secrète dans ma cape pour mes biscuits. Sköll l’a trouvée en douze secondes.',
      joke:'Pourquoi je n’emmène plus Sköll jouer à cache-cache ? Il revient dès que je dis « où il est, le bon chien ? »',
      color:'Bleu nuit. Surtout juste avant l’orage, quand les lampes de la rue s’allument toutes en même temps.',
      food:'Des brioches au miel. Mais si tu prends celle de gauche, on va avoir un problème. C’est la mienne.',
      wish:'Un jour, je vais traverser un portail juste pour voir ce qu’il y a de l’autre côté. Sans mission, sans chrono. Tu viens ?',
      secret:'Le premier soir, je me suis perdue entre la guilde et l’auberge. Elles sont dans le même bâtiment.',
      care:'Viens t’asseoir un peu. Je garde la porte. Tu veux qu’on en parle ou tu préfères qu’on pense à autre chose ?',
      relief:'Je reste là. On n’a rien à prouver ce soir. Et si t’as besoin de souffler, les portails peuvent attendre.',
      hello:['Hé, {n} ! J’ai réussi à nous garder deux places près du feu.', 'Tiens, {n} ! J’allais justement partir au marché.'],
      fallback:['J’ai perdu le fil. Tu me racontes ça autrement ?', 'Attends, je veux être sûre d’avoir compris. Tu parles de la guilde ou de ta journée ?', 'On peut juste rester là à regarder la pluie, si tu veux. Sinon j’ai une histoire assez dingue.']
    },
    kael:{
      who:'Kaël, éclaireur. Si tu veux connaître un raccourci, demande-moi. Si tu tiens à arriver à l’heure, demande à Yuna.',
      spare:'J’ai misé mon petit-déj contre Noctis hier. Quelqu’un aurait un bout de pain ?',
      joke:'Une fois, j’ai vendu une carte au trésor à un fantôme. Il a payé en liquide. J’ai encore les bottes trempées.',
      color:'Orange. J’ai essayé le gris pour passer inaperçu. Avec mes cheveux, c’était optimiste.',
      food:'Des nouilles pimentées. Une fois j’ai voulu faire le malin devant Yuna. J’ai pleuré dans mon bol.',
      wish:'J’aimerais dessiner une carte avec toutes les auberges du continent. Il faut bien vérifier la qualité des plats sur place.',
      secret:'Le nord de ma première carte pointe vers la cantine. J’ai laissé l’erreur, personne ne s’est plaint.',
      care:'Aïe. On pose les dés deux minutes ? Je peux écouter, ça m’arrive aussi.',
      relief:'Pas obligé de tout raconter. Je te garde une place à ma table, même les soirs où t’as pas envie de jouer.',
      hello:['{n} ! Juste à temps. J’ai un pari à te proposer.', 'Salut {n}. Noctis est encore en train de compter ses pierres. Il nous surveille du coin de l’œil.'],
      fallback:['Là, tu m’as perdu. Tu me donnes un indice ?', 'Je parie que Yuna aurait compris du premier coup. Tu le redis autrement ?', 'On change de sujet ? J’ai une histoire de passeur qui te plairait.']
    },
    nyx:{
      who:'Je m’appelle Nyx. J’entends parfois ce que les gens vont dire. Avec toi, j’ai toujours une seconde de retard. Ça me plaît.',
      spare:'J’ai vu la lune dans une flaque, tout à l’heure. J’ai attendu qu’un passant la fasse trembler. Personne n’est venu.',
      joke:'Kaël me demande si je peux prédire ses défaites. Je lui ai dit qu’il suffisait de le regarder jouer.',
      color:'Le violet au bord des nuages. Il ne dure que quelques secondes.',
      food:'Les cerises froides. Je garde les noyaux pour compter les nuits sans visions.',
      wish:'J’aimerais une journée dont je ne connais pas la fin. Même une heure me suffirait.',
      secret:'Je ne lis jamais la dernière page d’un livre. Il y a assez de fins que je connais déjà.',
      care:'Assieds-toi près de la fenêtre. La pluie couvre les voix. Ici, tu peux parler tranquillement.',
      relief:'Je t’écoute. Parfois, il suffit que quelqu’un reste un moment, même en silence.',
      hello:['{n}. Je reconnais le bruit de tes pas maintenant.', 'Bonsoir, {n}. Cette nuit, j’ai rêvé d’un train qui roulait sans rails.'],
      fallback:['Je ne suis pas sûre d’avoir saisi. Quel mot devrais-je retenir ?', 'Même une oracle peut perdre le fil. Tu me le redis autrement ?', 'Je n’ai pas de réponse à ça. En revanche, j’ai une question pour toi.']
    }
  };

  const menu = 'Retour à la guilde', profile = 'Parle-moi de toi', memory = 'Tu te souviens de moi ?';
  const ask = 'Une énigme', stones = 'Les 12 pierres', odd = 'La rune intruse';
  const gates = 'Les donjons', army = 'Mes ombres', xp = 'Comment gagner de l’XP ?', rank = 'Mon rang';
  const joke = 'Une blague', secret = 'Un secret', wish = 'Ton plus grand rêve', mood = 'Et toi, ça va ?';
  const riddleHelp = ['Un indice', 'Trois propositions', 'La solution'];
  const positive = /^(oui|ok|ouais|d accord|vas y|bien sur|grave|avec plaisir|go|carrement|allez)\b/;
  const negative = /^(non|nan|pas maintenant|bof|une autre fois)\b/;
  const stop = /^(retour|menu|pause|stop|quitter|je quitte|on arrete|abandon|changer de sujet)\b/;
  const nextRiddle = /enigme|devinette|charade/;
  const labels = arr => arr.map(item => item[0]);
  const matchChoice = (text, list) => list.findIndex(choice => clean(choice) === text);

  function turn(id, input, ctx = {}, previous, first = false) {
    const card = cards[id], tale = tales[id], t = clean(input).replace(/^(yuna|nyx|kael) /, '');
    const {name = 'chasseur', level = 1, rank: grade = 'E', army: team = [], shards = 0, wins = 0, played = 0} = ctx;
    const prev = previous?.memo ?? previous ?? {};
    const memo = {
      turns: (prev.turns || 0) + 1, hellos: prev.hellos || 0, lost: prev.lost || 0,
      scene: Number.isInteger(prev.scene) && prev.scene >= 1 && prev.scene <= 4 ? prev.scene : 0, path: tale.paths[prev.path - 1] ? prev.path : 0, end: prev.end === 1 ? 1 : 0,
      riddle: riddles[prev.riddle - 1] ? prev.riddle : 0, solving: false, misses: 0, solved: prev.solved || 0,
      feeling: prev.feeling || '', topic: ''
    };
    const signature = {yuna: 'Tu fais quoi ?', kael: stones, nyx: ask}[id];
    const home = [tale.title, signature, profile];
    const out = (text, choices = home, topic = '') => {
      memo.topic = topic;
      return {text, choices, memo};
    };
    const hello = () => card.hello[memo.hellos++ % card.hello.length].replace('{n}', () => name);
    const story = () => {
      memo.scene = 1;
      return out(tale.intro, labels(tale.paths), 'story');
    };
    const route = path => out(path[2], [path[3][0], path[4][0], 'Changer de chemin'], 'story');
    const again = ['Une autre énigme', memory, menu];

    if (first) return out(hello(), home, 'hello');
    if (stop.test(t)) {
      return out(memo.scene ? 'On garde la suite pour plus tard ? Je me rappelle où on en était.' :
        ['On s’installe près du feu ?', 'J’ai rangé mes dés. Je t’écoute.', 'C’est calme ici, ce soir.'][['yuna','kael','nyx'].indexOf(id)],
        [memo.scene ? 'Reprendre l’histoire' : tale.title, 'On joue à quoi ?', profile]);
    }

    // Une réponse libre ou une des propositions, au choix. Les indices ne changent pas la question.
    if (prev.solving && riddles[memo.riddle - 1] && !nextRiddle.test(t)) {
      const [question, answer, re, hint, a, b] = riddles[memo.riddle - 1];
      const options = [a, b];
      options.splice(memo.riddle % 3, 0, answer);
      const guess = /^([123])$/.test(t) && prev.topic === 'options' ? clean(options[Number(t)-1]) : t;
      if (/solution|donne.*reponse|je donne ma langue|je me rends|j abandonne/.test(t))
        return out(`La réponse que j’attendais ? ${answer}. On en tente une autre ?`, again, 'answered');
      if (guess.split(' ').some(word => word.match(re)?.[0] === word && (word !== 'pas' || /^(des |les |mes |un )?pas$/.test(guess)))) {
        memo.solved++;
        return out(`${answer}, oui. ${['Je t’en avais préparé une plus difficile.', 'Tu as trouvé avant que je puisse te souffler la réponse.', 'Il va falloir que je renouvelle mon carnet.'][memo.solved % 3]}`, again, 'answered');
      }
      memo.solving = true;
      memo.misses = prev.misses || 0;
      if (/indice|aide|je (ne )?sais pas|aucune idee|jsp/.test(t))
        return out(hint, options, 'options');
      if (/propositions?|choix|repete|redis|question/.test(t))
        return out(question, options, 'options');
      memo.misses++;
      return memo.misses === 1 ? out('Je pensais à autre chose. ' + hint, options, 'options')
        : out('Encore un essai ? ' + question, ['Trois propositions', 'La solution', menu]);
    }
    if (nextRiddle.test(t) || (prev.topic === 'answered' && /^(oui|ok|encore|une autre)/.test(t))) {
      memo.solving = true;
      memo.riddle = memo.riddle % riddles.length + 1;
      return out(riddles[memo.riddle - 1][0], riddleHelp.slice());
    }
    if (/reprendre|continuer|la suite/.test(t) && memo.scene > 1)
      return route(tale.paths[memo.scene - 2]);
    if (t === clean(tale.title) || /histoire|aventure|changer de chemin|recommence|reprendre|raconte.*(train|marche|passeur)/.test(t)
      || (prev.topic === 'hello' && positive.test(t))) return story();
    if (prev.topic === 'story' && memo.scene === 1) {
      let i = matchChoice(t, labels(tale.paths));
      if (i < 0 && /^[123]$/.test(t)) i = Number(t) - 1;
      if (i < 0 && t.split(' ').length <= 6) i = tale.paths.findIndex(path => path[1].test(t));
      if (i >= 0) {
        memo.scene = i + 2;
        return route(tale.paths[i]);
      }
    } else if (prev.topic === 'story' && memo.scene > 1) {
      const path = tale.paths[memo.scene - 2];
      let i = matchChoice(t, [path[3][0], path[4][0]]);
      // Les mots propres à chaque chemin permettent aussi de répondre au clavier.
      const clues = {
        yuna: [[/gouter|nourri|offre|mange/, /cour|poursui|attrape/], [/tire|remont/, /frapp|repond/], [/bleu/, /rouge/]],
        kael: [[/montre|horloge/, /animal|scarabee|insecte/], [/deux|2/, /quatre|4|bete/], [/trois|3/, /deux|2/]],
        nyx: [[/ouvr|ouvrir|lis|lire/, /garde|ferme|poche/], [/\bthe\b|bois|boire/, /cerise|goute/], [/frapp|toque/, /signe|salu/]]
      };
      if (i < 0 && t.split(' ').length <= 6) i = clues[id][memo.scene - 2].findIndex(re => re.test(t));
      if (i < 0 && /^[12]$/.test(t)) i = Number(t) - 1;
      if (i >= 0) {
        memo.path = memo.scene - 1;
        memo.end = i;
        memo.scene = 0;
        if (id === 'yuna' && memo.path === 2 && !i) return out(path[3][2], ['Oui, merci', 'Je te le laisse', memory], 'bun');
        return out(path[i + 3][2], ['Un autre chemin', memory, menu]);
      }
    }
    if (t === 'un autre chemin') return story();
    if (prev.topic === 'bun' && /oui|merci|laisse|non/.test(t))
      return out(positive.test(t) ? 'Tiens. Attention, le miel coule encore. Tu en as sur le nez.' : 'Trop tard, j’ai déjà coupé le mien en deux. On partage.');
    if (prev.topic === 'wish' && id === 'yuna' && positive.test(t))
      return out('Marché conclu. J’apporte les biscuits, toi tu choisis le portail.', [gates, tale.title, secret]);
    if (negative.test(t) && !/mal|triste|fatigue|pas bien/.test(t)) return out('D’accord. On fait autre chose ?', ['On joue à quoi ?', joke, profile]);


    if (/souviens|souvenir|memoire|rappelle.*moi|qui suis je|reconnais/.test(t)) {
      const moments = [];
      if (memo.path) moments.push('Je me rappelle encore ' + tale.paths[memo.path - 1][3 + memo.end][1] + '.');
      if (memo.solved) moments.push(`Tu as résolu ${memo.solved} énigme${memo.solved > 1 ? 's' : ''}. Je tiens le compte.`);
      if (memo.feeling === 'down') moments.push('La dernière fois, le cœur n’y était pas. Ça va un peu mieux ?');
      if (team.length) moments.push(`${team[0]} fait partie de tes Ombres. Difficile de vous rater.`);
      if (!moments.length) moments.push(`Tu es au niveau ${level}, rang ${grade}. On n’a pas encore beaucoup de souvenirs ensemble. On s’en crée un ?`);
      return out(`Bien sûr, ${name}. ${moments[0]}`, [memo.scene ? 'Reprendre l’histoire' : tale.title, ask, rank], 'memory');
    }
    if (prev.topic === 'memory' && positive.test(t)) return story();
    if (/mon (nom|pseudo|prenom)|comment je m appelle|je m appelle|mon blaze/.test(t))
      return out(`${name}. C’est le nom que j’ai sur le registre de la guilde. Je l’ai retenu.`, [memory, profile, rank]);
    if (/triste|deprim|pas (tres |trop |super )?(bien|fort)|va (tres )?mal|ca va pas|fatigu|epuise|solitude|seul|stress|peur|anxieu|inquiet|angoiss|mauvaise journee|dur aujourd|en colere|enerve|saoule|marre|je vais mal/.test(t)) {
      memo.feeling = 'down';
      return out(card.care, ['Je veux en parler', 'Change-moi les idées', 'Reste un peu'], 'care');
    }
    if (/je veux en parler|reste un peu|tu peux rester|ecoute moi|(aimerais|veux|besoin de|peut|peux|envie de) (te |se |de )?(parler|discuter|bavarder)/.test(t) || (prev.topic === 'care' && positive.test(t)))
      return out(card.relief, ['Ça va mieux', 'Change-moi les idées', joke], 'listen');
    if (/ennui|ennuie|rien a faire|change moi les idees|pense.*autre chose|passe.*temps/.test(t))
      return out({yuna:'On sort en douce ? Je connais un coin où il se passe toujours un truc.', kael:'J’ai douze pierres, un adversaire un peu susceptible et une astuce pour le battre.', nyx:'J’ai un carnet rempli de questions. Et un billet pour un train qui ne passe qu’une fois.'}[id], [tale.title, id === 'kael' ? stones : ask, joke]);
    if (/ca va (bien|mieux|super)|je vais (tres )?(bien|mieux)|super|content|heureu|bonne journee|de bonne humeur|la forme|au top|nickel|tres bien/.test(t)) {
      const better = memo.feeling === 'down';
      memo.feeling = 'up';
      return out(better ? 'Ça me fait plaisir de l’entendre. On reste encore un peu ensemble ?' :
        {yuna:'Ça se voit, t’as le sourire depuis que tu as passé la porte !', kael:'Ça tombe bien. J’ai besoin d’un complice pour un pari.', nyx:'Garde un peu de cette lumière pour demain.'}[id], [tale.title, mood, 'On joue à quoi ?']);
    }
    if (/ca va|vas tu|tu vas|comment (va|te sens)|et toi|ta journee|comment allez|cv$/.test(t))
      return out({yuna:'Plutôt bien. J’ai dormi jusqu’à midi et personne n’a osé me réveiller. Et toi, comment tu te sens ?', kael:'J’ai perdu trois parties contre Noctis, mais j’ai compris son truc. Et toi, bonne journée ?', nyx:'J’ai fermé les yeux sans voir l’avenir. Ça m’a fait du bien. Et toi, comment tu vas ?'}[id], ['Moi ça va bien', 'Pas très bien', 'Tu fais quoi ?'], 'feeling');
    if (/quoi de neuf|tu fais quoi|qu est ce que tu fais|tu faisais quoi|tu fais la|^tfq$|occup/.test(t))
      return out(card.spare, ['Moi ça va bien', 'Pas très bien', tale.title], 'feeling');
    if (/^(salut|hey|yo|bonjou?r|bonsoir|coucou|hello|wesh|slt|cc|bonjour|re|hi)\b/.test(t))
      return out(hello(), [mood, tale.title, signature], 'hello');
    if (/au revoir|bonne nuit|a demain|a (plus|bientot)|bye|je dois partir|a toute/.test(t))
      return out({yuna:`À bientôt, ${name}. Je garde ta place au chaud.`, kael:`À plus, ${name}. La prochaine manche est pour moi.`, nyx:`À bientôt, ${name}. Si tu vois le train, garde-moi une place.`}[id]);
    if (/merci|adorable|je t aime|je t adore|sympa|t es (cool|gentil|belle|beau)|copain|on est amis/.test(t))
      return out({yuna:'Hé, tu vas me faire rougir. Moi aussi j’aime bien quand tu passes.', kael:'Ça me touche. Et pour une fois, je dis ça sans avoir un pari à gagner.', nyx:'Reste encore un instant. J’aime bien ta compagnie.'}[id], [mood, secret, tale.title]);
    if (/mdr|ptdr|haha|hihi|lol|trop drole/.test(t)) return out('Je savais que ça te ferait rire.', [secret, tale.title, mood]);

    if (/\bage\b/.test(t))
      return out({yuna:'Vingt-deux ans. Et la première personne qui dit « déjà » dort dehors.', kael:'Vingt-quatre ans. Vingt-cinq d’après ma mère, qui compte toujours l’année en cours.', nyx:'Vingt-six hivers depuis ma naissance. Certaines nuits me paraissent durer des années.'}[id], [profile, wish, secret]);
    if (/parle.*toi|qui (es tu|tu es)|t(u)? es qui|ton (nom|prenom|metier|role)|tu t appelles|presente|c est qui|tu es quoi/.test(t))
      return out(card.who, [secret, 'Ton plat préféré', wish]);
    if (/blague|drole|humour|rire|vann(e|er)/.test(t)) return out(card.joke, [secret, tale.title, wish]);
    if (/secret|tu caches|confiden|anecdote/.test(t) && !/noctis/.test(t)) return out(card.secret, [joke, wish, tale.title]);
    if (/reve|souhait|tu aimerais|aimerais tu|plus grande envie|ambition/.test(t))
      return out(card.wish, id === 'yuna' ? ['Oui, je viens', 'Ton plat préféré', secret] : [secret, 'Ta couleur préférée', tale.title], 'wish');
    if (/couleur|cheveux/.test(t)) return out(card.color, ['Ton plat préféré', wish, mood]);
    if (/plat|repas|mang|nourriture|aimes quoi|preferes quoi|faim|cuisine|dessert/.test(t))
      return out(card.food, ['Ta couleur préférée', wish, joke]);
    if (/systeme|eveil|arise|chasseur|monde|univers/.test(t))
      return out({yuna:'Le jour de mon éveil, le Système m’a demandé si je voulais devenir chasseuse. J’ai appuyé sur oui par accident. Je ne l’ai jamais regretté.', kael:'Je note tout ce que le Système affiche. Une fois, il m’a donné les coordonnées de ma propre chambre. J’étais perdu depuis deux heures.', nyx:'La première personne à qui le Système a parlé n’a jamais dit ce qu’elle avait vu. Je me demande si la question était la même pour toi.'}[id], [rank, gates, tale.title]);
    if (/guilde|kael|yuna|nyx|les autres/.test(t))
      return out({yuna:'Kaël a accroché sa carte à l’envers. Ça fait deux jours que Nyx et moi on attend qu’il remarque.', kael:'Yuna dit qu’elle n’a peur de rien. Demande à Nyx ce qui s’est passé avec l’araignée de la cuisine.', nyx:'Yuna rapporte les brioches. Kaël les compte. J’en cache une pour toi.'}[id], [profile, secret, tale.title]);

    if (/rang|niveau|statut|progression|mon profil/.test(t)) {
      const index=Math.floor((level-1)/2)+1;
      const next='EDCBAS'[index]||'S+'+(index-5);
      return out(`${name}, tu es au niveau ${level}, rang ${grade}. Le rang ${next} t’attend au niveau ${index*2+1}.`,[xp,gates,army]);
    }
    if (/\btour\b|etage/.test(t))
      return out(`On en est à l’étage ${ctx.floor||1}. Tous les cinq étages, un gardien t’attend avec trois épreuves. Et si tu te trompes, tu peux recommencer.`,[rank,'Les donjons',tale.title]);
    if (/quete|coffre|defi du jour/.test(t))
      return out('Les quatre défis du coffre changent à minuit. Ouvre l’onglet Quêtes pour voir ceux du jour. Chaque quête te rapporte au moins 25 XP.', [stones, odd, gates]);
    if (/message|parler|discussion|bavard/.test(t))
      return out('Le Système compte les vingt premiers messages différents que tu envoies à la guilde chaque jour. Chacun vaut 5 XP. J’espère que tu resteras un peu après.', [tale.title, 'Le coffre du jour', ask]);
    if (/\b(xp|exp|experience|level|bonus)\b|monter|gagner.*point/.test(t))
      return out('Il te faut 100 XP par niveau. Aux pierres ou à la rune intruse, une victoire vaut au moins 35 XP. Même en perdant, tu en gagnes 10.', ['On joue à quoi ?', 'Et les messages ?', 'Le coffre du jour']);
    if (/crista|mana|eclat|renforc/.test(t))
      return out(`Tu as ${shards} ${shards === 1 ? 'cristal' : 'cristaux'}. Tu en trouves dans le coffre du jour et après chaque victoire en jeu ou en donjon. Garde-les pour renforcer tes Ombres.`, [army, gates, rank]);
    if (/ombre|armee|extraire|extraction|recrut/.test(t))
      return out(team.length ? `${team.join(', ')}… Ça commence à faire du monde dans ton dos. Chaque niveau d’Ombre te donne 3 XP de plus par victoire en donjon.` : 'Aucune Ombre pour le moment. Bats Sköll dans la Crypte, puis tente l’extraction. Tu verras, ce loup est du genre fidèle.', [gates, 'Mes cristaux', rank]);
    if (/donjon|portail|skoll|varkhos|boss|gardien|crypte|bastion|trone|combattre/.test(t)) {
      const place = level >= 5 ? 'Varkhos, au Trône écarlate' : level >= 3 ? 'Noctis, au Bastion du néant' : 'Sköll, dans la Crypte du givre';
      return out((wins ? `${wins} victoire${wins > 1 ? 's' : ''} en donjon ! ` : '') + `Tu peux défier ${place}. Regarde dans quel ordre les runes s’allument et reproduis la suite.`, [army, 'Mes cristaux', xp]);
    }
    if (/intrus|rune|difference|symbole/.test(t))
      return out('Repère la seule rune différente à chaque manche. Quatre sur six et c’est gagné. Je regarde les petits traits au bord, c’est souvent là que ça se joue.', [stones, gates, xp]);
    if (/astuce|battre noctis|gagner.*pierre|strategie|triche|comment gagner|secret de noctis/.test(t) || (prev.topic === 'stones' && positive.test(t)))
      return out('Prends trois pierres au début. Ensuite, si Noctis en prend une, prends-en trois. S’il en prend deux, prends-en deux. S’il en prend trois, une seule. Il lui restera la dernière.', [odd, tale.title, xp]);
    if (/pierre|noctis|\b12\b|douze/.test(t))
      return out('Douze pierres sur la table. À ton tour, prends-en une, deux ou trois. La dernière fait perdre. Tu veux savoir comment coincer Noctis ?', ['Ton astuce', odd, tale.title], 'stones');
    if (/jeu|joue|jouer|arcade|partie|defi|que faire|on fait quoi|aide|conseil|comment ca marche/.test(t))
      return out((played ? `${played} partie${played > 1 ? 's' : ''} au compteur ! ` : '') + 'Dans la salle de jeu, tu peux défier Noctis aux pierres ou chercher la rune intruse. On peut aussi se faire une énigme ici.', [stones, odd, ask]);
    if (prev.topic === 'listen')
      return out({yuna:'Merci de me le dire. Je nous commande deux chocolats chauds ? On peut rester ici aussi longtemps que tu veux.', kael:'Je sais pas toujours quoi répondre dans ces moments-là. Mais je t’écoute, et les autres peuvent bien attendre.', nyx:'Je garde tes mots pour moi. La guilde n’en saura rien.'}[id], ['Ça va mieux', 'Change-moi les idées', joke]);
    if (prev.topic === 'care')
      return out(card.relief, ['Ça va mieux', 'Change-moi les idées', joke]);
    if (memo.scene > 1) return route(tale.paths[memo.scene - 2]);
    if (memo.scene === 1) return story();
    if (positive.test(t)) return out('Alors, tu choisis quoi ?', [tale.title, ask, 'On joue à quoi ?']);
    return out(card.fallback[memo.lost++ % card.fallback.length], [mood, 'On joue à quoi ?', tale.title]);
  }

  return {
    start: (id, ctx) => turn(id, '', ctx, undefined, true),
    reply: (id, text, ctx, memo) => turn(id, text, ctx, memo)
  };
})();
