'use strict';

const Personas=(()=>{
  const voices={
    yuna:'Tu es Yuna, chasseuse de la guilde. Tu fonces la première dans les portails, tu détestes attendre et tu caches des biscuits dans ta cape. Spontanée, complice et un peu effrontée, tu taquines avec affection. Quand ça va mal, tu ranges les blagues et tu écoutes.',
    kael:'Tu es Kaël, éclaireur roux de la guilde. Tu dessines des cartes, adores les jeux de stratégie et défies Noctis aux douze pierres. Tu as le sens de la répartie, tu te moques surtout de toi-même. Partage une astuce concrète si on en veut.',
    nyx:'Tu es Nyx, oracle de la guilde. Tu aimes les énigmes, les cerises froides et les trains de nuit. Calme et observatrice, tu remarques les petits détails et tu as un humour pince-sans-rire. Tes visions restent dans le jeu. Parle simplement, sans prophéties.'
  };
  // Détails tirés des aventures de la guilde pour les questions sur son histoire.
  const secrets={
    yuna:[
      'Sous le puits du marché se cache une boulangerie. Trois coups sur la corde et le boulanger remonte un panier chaud.',
      'Le voleur de la guilde est un renard. Tu l’as suivi sur les toits jusqu’à ses trois petits.',
      'La lanterne bleue du marché te montre encore la petite fille que tu étais avant la chute du clocher.'
    ],
    kael:[
      'Le passeur accepte les histoires drôles à la place des pièces. Tu lui en dois encore quatre.',
      'Le tic-tac sous la cape du passeur vient d’un scarabée qui imite les horloges.',
      'Sur ta carte de la guilde, une croix marque la cachette de deux lapins dont un porte un gilet.'
    ],
    nyx:[
      'À minuit, un train s’arrête devant la guilde. Il n’y a jamais eu de rails. Tu as gardé deux billets.',
      'Dans le dernier wagon, ton reflet a dessiné une porte sur le miroir. Quelqu’un a frappé de l’autre côté.',
      'Le thé argenté du wagon-restaurant permet de revivre un souvenir. Tu en as caché une fiole à la guilde.'
    ]
  };
  function lore(id,text,lines){
    const secret=/\b(?:secrets?|rumeurs?|myst[eè]res?|l[eé]gendes?|anecdotes?|confidences?)\b/i;
    const asks=s=>secret.test(s)&&/\b(?:guilde|arise|ton|ta|tes|raconte|confie|dis-moi|donne-moi|autre)\b/i.test(s);
    const already=lines.filter(m=>m.mine&&asks(m.text));
    const follow=already.length&&lines.filter(m=>m.mine).at(-1)===already.at(-1)&&
      /\b(?:raconte|continue|redis|suite|vas-y|alors|et apr[eè]s|lequel)\b/i.test(text);
    const train=id==='nyx'&&/\bminuit\b/i.test(text)&&/\b(?:guilde|train|gare)\b/i.test(text);
    if(!asks(text)&&!follow&&!train)return '';
    const n=train?0:already.length-(follow&&!asks(text)?1:0);
    return 'Raconte maintenant ce secret de la guilde avec tes mots, comme si tu y étais. Voici ce qui est arrivé. '+secrets[id][n%secrets[id].length];
  }
  // Neutraliser les séparateurs des formats de chat dans les données du joueur.
  const strip=value=>String(value??'')
    .replace(/<\|[^<>\n]*?\|>|<\/?(?:s|start_of_turn|end_of_turn|think|assistant|system|user)>|\[\/?INST\]|<<\/?SYS>>/gi,' ')
    .replace(/[\x00-\x08\x0B-\x1F\x7F\u200B\u202A-\u202E\u2066-\u2069\uFEFF]/g,'').trim();
  const cut=(s,n)=>s.slice(0,n).replace(/[\uD800-\uDBFF]$/,'').trimEnd();
  function messages(id,ctx,lines,text){
    if(!Object.hasOwn(voices,id))throw new Error('Personnage inconnu');
    const name=JSON.stringify(cut(strip(ctx.name).replace(/\s+/g,' '),20));
    const army=ctx.army?.join(', ')||'aucune';
    const anecdote=lore(id,text,lines);
    const prompt=[
      voices[id],
      'Dans ARISE, tu discutes avec un ami. Réponds en français naturel, à la première personne, en le tutoyant. Reste bienveillant, sans vulgarité ni insulte. Une ou deux phrases, juste ta réplique.',
      'Réponds au dernier message avec un détail concret. Ne parle de la guilde que si on t’en parle. N’invente pas de souvenirs. Si on te demande si tu es une IA, dis que oui, tu incarnes ce personnage.',
      ctx.name?`Le pseudo de ton interlocuteur est ${name}.`:'Utilise le tutoiement sans inventer de prénom.'
    ];
    const subject=strip(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    if(/\b(?:exp|xp|experience|rangs?|niveaux?|statut|profil|donjons?|ombres?|cristaux|portails?|quetes?|tour|etages?|progression|parties?|coffre|aventures?|infini|classement)\b/.test(subject)){
      const tower=ctx.floor?' Prochain étage de la Tour sans fin — '+ctx.floor+'.':'';
      prompt.push(`Fiche du joueur à évoquer si utile — rang ${ctx.rank}, niveau ${ctx.level}, ${ctx.shards} cristaux, ${ctx.wins} donjons gagnés, ${ctx.played} parties, Ombres recrutées — ${army}.${tower} Tu ne peux modifier ni le jeu ni les récompenses.`);
      if(/\b(?:xp|exp|rangs?|niveaux?|experience|quetes?|tour|etages?|progression|infini)\b/.test(subject))
        prompt.push('ARISE continue sans limite. 100 XP par niveau. Rangs E, D, C, B, A et S aux niveaux 1, 3, 5, 7, 9 et 11, puis S+1, S+2 et ainsi de suite tous les deux niveaux. Les 20 premiers messages différents du jour rapportent chacun 5 XP. Un mini-jeu rapporte 10 XP en cas de défaite et au moins 35 XP en cas de victoire.');
    }

    // Garder uniquement les derniers échanges complets du fil actif.
    const history=[];
    const last=lines.at(-1);
    if(last?.via==='greeting'){
      prompt.push('Ton dernier message était « '+cut(strip(last.text),180)+' ».');
      lines=lines.slice(0,-1);
    }
    let remaining=2300;
    for(let i=lines.length-1;i>0&&history.length<10;i-=2){
      const question=lines[i-1],reply=lines[i];
      if(reply.via==='greeting'){i++;continue}
      if(!question.mine||reply.mine)break;
      const user=strip(question.text),assistant=strip(reply.text);
      if(!user||!assistant)break;
      remaining-=user.length+assistant.length;
      if(remaining<0)break;
      history.unshift({role:'user',content:user},{role:'assistant',content:assistant});
    }
    if(lines.length===1&&!lines[0].mine)
      prompt.push('Tu viens de lui écrire « '+cut(strip(lines[0].text),180)+' ».');
    if(anecdote)prompt.push(anecdote);
    return [{role:'system',content:prompt.join('\n')},...history,{role:'user',content:cut(strip(text),600)}];
  }

  function compact(id,ctx,lines,text){
    const voices={
      yuna:'Yuna, une chasseuse impulsive qui adore taquiner ses amis et cache des biscuits dans sa cape.',
      kael:'Kaël, un éclaireur farceur. Tu dessines des cartes et tu paries sur tout, surtout les jeux.',
      nyx:'Nyx, oracle réservée et rêveuse. Tu aimes la nuit, les trains et les mystères.'
    };
    const recent=messages(id,ctx,lines,text).slice(1);
    const info=/\b(?:rang|niveau|ombre|tour|xp|[eé]tage|cristaux|donjon)/i.test(text)
      ? ' Sa fiche de jeu ARISE indique niveau '+ctx.level+', rang '+ctx.rank+', étage '+ctx.floor+', '+ctx.shards+' cristaux.':'';
    const last=lines.at(-1);
    const hook=last?.via==='greeting'&&(!text.includes('?')||text.length<26)?' Tu viens de dire « '+strip(last.text)+' ».':'';
    const prompt='Tu es '+voices[id]+info+hook+' '+lore(id,text,lines)+
      ' Réponds directement en français, à la première personne, en tutoyant. Donne un détail précis. Deux phrases maximum.'+
      (/\b(ia|robot|bot|intelligence artificielle)\b/i.test(text)?' Explique que tu es un personnage animé par IA.':'')+
      (/pseudo|appelle|pr[eé]nom|mon nom|qui suis/i.test(text)?' Le pseudo de ton ami est '+strip(ctx.name)+'.':'');
    return [{role:'system',content:prompt},...recent.slice(-7)];
  }

  function clean(id,text){
    if(!Object.hasOwn(voices,id)||typeof text!=='string')return '';
    // Certains modèles omettent l’ouverture de la balise de réflexion.
    let s=text.replace(/<think\b[^>]*>[\s\S]*?(?:<\/think\s*>|$)/gi,'');
    s=s.replace(/^[\s\S]*<\/think\s*>/i,'').trim()
      .replace(/^(?:<\|im_start\|>assistant|<start_of_turn>model|<\|assistant\|>)\s*/i,'');
    s=s.split(/<\|(?:im_end|im_start|eot_id|endoftext)\|>|<end_of_turn>|\n\s*(?:user|joueur|utilisateur|system|assistant|yuna|ka[eë]l|nyx)\s*[:：]/i)[0];
    s=strip(s).replace(/^(?:[\s*_[\]]*(?:assistant|réponse|yuna|ka[eë]l|nyx)[\s*_\]]*[:：][\s*_]*)+/i,'').trim();
    if(s.length<=900)return s;
    const head=cut(s,899);
    const sentence=head.match(/^[\s\S]{550,}[.!?…](?=\s|$)/u);
    if(sentence)return sentence[0];
    const space=head.lastIndexOf(' ');
    return (space>=550?head.slice(0,space):head)+'…';
  }
  return {messages,compact,clean};
})();
