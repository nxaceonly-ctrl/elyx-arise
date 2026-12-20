'use strict';
const Player=(()=>{
  const pages={status:'Statut',games:'Jouer',chat:'Discuter',quests:'Quêtes',army:'Ombres'};
  const titles={status:'Statut du joueur',games:'Salle de jeu',chat:'La guilde',quests:'Quêtes quotidiennes',army:'Armée des Ombres'};
  const attributes=[
    ['Force','sword','+2 XP par victoire en donjon.'],
    ['Agilité','swift','+1 XP par quête et par victoire.'],
    ['Vitalité','heart','+2 XP par quête quotidienne.'],
    ['Intelligence','mind','+1 cristal par tranche de 3 points, à chaque victoire.'],
    ['Perception','eye','+1 cristal dans le coffre quotidien par point investi.']
  ];
  const beasts=[
    {name:'Sköll',kind:'Loup du givre',gate:'Crypte du givre',level:1,exp:65,gems:3,tone:'#57dcff'},
    {name:'Noctis',kind:'Chevalier du néant',gate:'Bastion du néant',level:3,exp:90,gems:5,tone:'#bf9bff'},
    {name:'Varkhos',kind:'Dragon écarlate',gate:'Trône écarlate',level:5,exp:125,gems:8,tone:'#ff7783'}
  ];
  const arrivals=[
    'Sur la glace, les traces de pattes s’arrêtent net. Un grondement monte derrière toi.',
    'Le chevalier n’a pas bougé. Pourtant, la pointe de son épée est tournée vers toi.',
    'Les braises au fond de la salle viennent de cligner des yeux.'
  ];
  const vows=[
    'Sköll se relève. Cette fois, il vient se placer à tes côtés.',
    'Noctis plante son épée dans la pierre et pose un genou à terre.',
    'Varkhos baisse la tête. Tu sens son souffle chaud sur ta paume.'
  ];
  let page='status',fight=null;
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const level=()=>1+Math.floor(state.xp/100);
  const grade=l=>['E','D','C','B','A','S'][Math.floor((l-1)/2)]||'S+'+(Math.floor((l-1)/2)-5);
  const rank=()=>grade(level());
  const points=()=>level()*3-sum(state.stats);
  const questGain=()=>25+2*state.stats[2]+state.stats[1];
  const dailyGems=()=>8+state.stats[4];
  const exp=i=>beasts[i].exp+2*state.stats[0]+state.stats[1]+sum(state.army)*3;
  const gems=i=>beasts[i].gems+Math.floor(state.stats[3]/3);
  const complete=()=>state.quests.filter(q=>q.claimed).length;
  const num=n=>String(n).padStart(2,'0');
  const labelGems=n=>n+(n===1?' cristal':' cristaux');
  const line=(n,max)=>`<div class="meter" aria-hidden="true"><i style="width:${100*n/max}%"></i></div>`;
  const portrait=i=>`<span class="portrait p${i}" aria-hidden="true"></span>`;
  const btn=(title,act,id='',cls='',off=false)=>`<button class="choice ${cls}" data-act="${act}" data-id="${id}" ${off?'disabled':''}>${title}</button>`;
  const cal=(a,title,id,ic,disabled=false)=>`<button class="small" title="${title}" aria-label="${title}" data-act="${a}" data-id="${id}" ${disabled?'disabled':''}>${icon(ic,18)}</button>`;
  function go(to){
    modal.close();fight=null;
    page=to;
    newDay();render();
    game.classList.remove('arrive');void game.offsetWidth;game.classList.add('arrive');
    window.scrollTo(0,0);
  }
  function render(){
    Guild.leave();
    document.title='ARISE — '+titles[page];
    tabs.innerHTML=Object.entries(pages).map(([k,v])=>`<button data-act="page" data-id="${k}" ${page===k?'aria-current="page"':''}>${icon(k)}${v}</button>`).join('');
    game.innerHTML=`<div class="page-title"><h1>${titles[page]}</h1>
      <div class="totals"><span class="badge-level">Niv. ${num(level())}</span><span title="Cristaux de mana">${icon('gem')} ${state.shards}</span></div></div>`+
      ({status,quests,games:lobby,chat:Guild.html,army:()=>gallery(true)})[page]();
    if(page==='chat')Guild.mount(context,chatReward);
    tick();
  }
  function status(){
    const available=points(),recruits=state.army.filter(Boolean).length;
    const role=['Éveillé','Maître des ombres','Seigneur des ombres','Monarque des ombres'][recruits];
    return `<div class="status-grid">
      <section class="pane profile">
        <div class="character" aria-hidden="true"></div>
        <div class="profile-top">
          <div class="eyebrow">Chasseur &nbsp; / &nbsp; Rang ${rank()}</div>
          <div class="nickname"><h2>${esc(state.name)}</h2>${cal('rename','Modifier le pseudo','','edit')}</div>
          <p>${role}</p>
          <div class="next-step">Rang ${grade(level()+2)} au niveau ${level()+(level()%2?2:1)}</div>
        </div>
        <div class="profile-foot">
          <div class="level">Niveau <b>${num(level())}</b></div>
          <div class="spread"><span>Expérience</span><strong>${state.xp%100} / 100 XP</strong></div>
          ${line(state.xp%100,100)}
        </div>
      </section>
      <section class="pane stats">
        <div class="spread"><h2>Attributs</h2>${cal('info','Effets des attributs','','info')}</div>
        <p class="points"><b>${available}</b> point${available===1?'':'s'} à répartir</p>
        <div class="stat-list">${attributes.map(([name,ic],i)=>`<div class="stat">${icon(ic,21)}${name}<b>${10+state.stats[i]}</b>${cal('raise','Augmenter '+name,i,'plus',available<1)}</div>`).join('')}</div>
      </section>
      <button class="pane shortcut gate-short" data-act="page" data-id="games">
        ${portrait(1)}<span class="eyebrow">${icon('games')} Jouer</span>
        <span class="sub-title">Tour · Étage ${state.floor}</span>
      </button>
      <button class="pane shortcut gate-short" data-act="page" data-id="chat">
        <span class="face yuna" aria-hidden="true"></span><span class="eyebrow">${icon('chat')} Discuter</span>
        <span class="sub-title">La guilde</span>
      </button>
    </div>`;
  }
  function info(){
    popup('Attributs',`<p>Tu gagnes 3 points par niveau. Ton rang monte tous les deux niveaux. Après S, tu passes S+1, S+2 et ainsi de suite.</p>
      <div class="effects">${attributes.map(([name,ic,desc],i)=>`<div>${icon(ic)}<div><b>${name} · +${state.stats[i]}</b><p class="muted">${desc}</p></div></div>`).join('')}</div>
      ${btn('Répartir à nouveau','respec','','wide',!sum(state.stats))}`);
  }
  const objectives=[
    ['Termine une partie des 12 pierres','Jouer','arcade','stones'],
    ['Termine une partie de la Rune intruse','Jouer','arcade','runes'],
    ['Envoie trois messages à la guilde','Discuter','page','chat'],
    ['Bats un gardien de donjon','Voir les donjons','portals',''],
    ['Passe un étage de la tour','Gravir la tour','tower',''],
    ['Termine deux mini-jeux','Jouer','page','games'],
    ['Gagne un mini-jeu','Jouer','page','games'],
    ['Gravis trois étages de la tour','Gravir la tour','tower',''],
    ['Échange cinq messages à la guilde','Discuter','page','chat'],
    ['Remporte deux donjons','Voir les donjons','portals','']
  ];
  // Même récompense que la quête soit terminée en jeu ou en conversation.
  function advance(...events){
    let bonus=0;
    state.quests.forEach((q,i)=>{
      if(q.claimed||!events.includes(state.route[i]))return;
      q.done++;
      if(q.done===q.goal){q.claimed=true;bonus+=questGain()}
    });
    return bonus;
  }
  function quests(){
    const left=4-complete();
    const tip=state.chest?'Ton prochain coffre sera là à minuit.':
      !left?'C’est bon, tu peux l’ouvrir.':
      left===1?'Il te reste une quête.':'Termine les quatre quêtes avant minuit pour ouvrir le coffre.';
    return `<div class="quest-grid"><section class="pane tasks">
      <div class="spread"><h2>Défis du jour</h2><span class="timer">${icon('clock',17)}<span id="clock"></span></span></div>
      <p class="muted">${!left?'Tu as terminé les quatre quêtes du jour.':'Chaque défi terminé te rapporte automatiquement '+questGain()+' XP de bonus.'}</p>
      ${state.quests.map((q,i)=>{
        const [title,label,action,id]=objectives[state.route[i]];
        return `<div class="task">
          <div class="task-title"><b>${title}</b><span>${q.done} / ${q.goal}</span></div>
          ${line(q.done,q.goal)}
          <div class="task-actions">${q.claimed?`<span class="claimed">${icon('yes')} Récompense reçue</span>`:btn(label,action,id)}</div>
        </div>`;
      }).join('')}
    </section>
    <aside class="pane reward">
      <div class="chest">${icon('chest',65)}</div>
      <h2>Coffre quotidien</h2><p>${complete()} / 4 quêtes accomplies</p>
      <p class="muted">${tip}</p>
      <b class="loot">${icon('gem')} ${labelGems(dailyGems())} de mana</b>
      ${btn(state.chest?'Coffre ouvert':left?'Verrouillé':'Ouvrir le coffre','chest','','wide primary',state.chest||left>0)}
    </aside></div>`;
  }
  function chest(){
    if(newDay()){render();toast('Une nouvelle journée commence.');return}
    if(complete()<4||state.chest)return;
    state.chest=true;state.shards+=dailyGems();play('loot');
    popup('Coffre ouvert',`<div class="reveal">${icon('chest',67)}<h3>+${labelGems(dailyGems())}</h3>
      <p>${sum(state.army)?'Tu peux les utiliser pour renforcer tes Ombres.':'Garde-les pour ta première Ombre.'}</p>${btn('Mes Ombres','page','army','primary wide')}</div>`);
    save();render();
  }
  const games=[
    ['stones','Les 12 pierres','Duel','Prends 1, 2 ou 3 pierres. Si tu prends la dernière, tu perds.'],
    ['runes','La rune intruse','Observation','Repère la rune différente. Quatre bonnes réponses sur six pour gagner.']
  ];
  const gameXP=()=>35+state.stats[1],gameGems=()=>2+Math.floor(state.stats[3]/3);
  function lobby(){
    return Tower.card(state.floor,...towerPrize())+`<div class="game-list">${games.map(([id,name,kind,desc],i)=>`
      <article class="pane quick-game ${id}">
        ${i?'<span class="face nyx" aria-hidden="true"></span>':portrait(1)}
        <div class="eyebrow">${kind} · ${state.won[i]} victoire${state.won[i]<=1?'':'s'}</div>
        <h2>${name}</h2><p>${desc}</p>
        <div class="game-action">${btn('Jouer','arcade',id,'primary')}<span>+${gameXP()} XP en cas de victoire</span></div>
      </article>`).join('')}</div>
      <h2 id="portals">${icon('gates',24)} Donjons</h2>${gallery(false)}`;
  }
  function towerPrize(){
    const boss=state.floor%5===0;
    return [(boss?115:38)+Math.floor(Math.log2(state.floor))*2+Math.floor(Math.sqrt(state.stats[1])),boss?8:2];
  }
  function climb(){
    const floor=state.floor;
    Tower.open(floor,({name})=>{
      if(floor!==state.floor)return;
      newDay();
      const [xp,gems]=towerPrize(),before=level(),bonus=advance(4,7);
      state.floor++;state.xp+=xp+bonus;state.shards+=gems;
      save();render();play(before!==level()?'level':'loot');
      popup('Étage '+floor+' franchi',`<div class="reveal">${icon('gates',48)}
        <h3>${esc(name)}</h3>
        <p>+${xp} XP · +${labelGems(gems)}</p>
        ${bonus?`<p>Défi du jour · +${bonus} XP</p>`:''}
        ${before!==level()?`<div class="new-level">Niveau ${num(level())} · Rang ${rank()}</div>`:''}
        ${btn('Étage '+state.floor,'tower','','primary wide')}
        <button data-act="close" class="link wide">Faire une pause</button>
      </div>`);
    });
  }
  function arcade(id){
    const i=games.findIndex(g=>g[0]===id);
    if(i===-1)return;
    Arcade.open(id,({won,text})=>{
      newDay();
      const before=level(),gain=won?gameXP():10,drop=won?gameGems():0,bonus=advance(i,5,won?6:null);
      state.played[i]++;if(won)state.won[i]++;
      state.xp+=gain+bonus;state.shards+=drop;
      save();render();
      const up=level()-before;
      play(up?'level':won?'loot':'quest');
      popup(games[i][1],`<div class="reveal">
        ${icon(won?'star':'games',50)}
        <h3>${won?'Victoire !':'Partie terminée'}</h3>
        <p>${esc(text)}</p>
        <div class="new-level">+${gain} XP${drop?' · +'+labelGems(drop):''}</div>
        ${bonus?`<p>Défi du jour · +${bonus} XP</p>`:''}
        ${up?`<div class="new-level">Niveau ${num(level())} · Rang ${rank()}</div>`:''}
        ${btn('Rejouer','arcade',id,'primary wide')}
        ${bonus&&complete()===4?btn('Voir le coffre','page','quests','wide'):'<button class="link wide" data-act="close">Retour</button>'}
      </div>`);
    });
  }
  function context(){
    return {name:state.name,floor:state.floor,level:level(),rank:rank(),army:beasts.filter((_,i)=>state.army[i]).map(b=>b.name),
      shards:state.shards,wins:sum(state.wins),played:sum(state.played)};
  }
  function chatReward(text){
    newDay();
    const before=level(),bonus=advance(2,8);
    const normalized=text.toLocaleLowerCase('fr').normalize('NFC').replace(/\s+/gu,' ').trim();
    // Compter les messages distincts sans dupliquer leur texte dans le compteur.
    let fingerprint=2166136261;
    for(const c of normalized)fingerprint=Math.imul(fingerprint^c.codePointAt(0),16777619);
    const key=(fingerprint>>>0).toString(36);
    const gain=state.rewarded.length<20&&!state.rewarded.includes(key)?5:0;
    if(gain)state.rewarded.push(key);
    state.xp+=gain+bonus;
    const up=level()>before;
    if(up)play('level');else play(bonus?'quest':'click');
    if($('#game .badge-level'))$('#game .badge-level').textContent='Niv. '+num(level());
    return [gain?'+'+gain+' XP':'',bonus?'Défi du jour +'+bonus+' XP':'',up?'Niveau '+level()+' · Rang '+rank():''].filter(Boolean).join(' · ');
  }

  function tick(){
    const clock=$('#clock');if(!clock||!inGame)return;
    const now=new Date(),end=new Date(now);end.setHours(24,0,0,0);
    const s=Math.floor((end-now)/1000);
    clock.textContent=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(num).join(':');
  }
  setInterval(()=>{
    if(document.hidden||!inGame)return;
    if(newDay()){
      if(page==='chat')Guild.dailyReset();
      else render();
    }else tick();
  },1000);
  function gallery(army){
    const n=state.army.filter(Boolean).length;
    const pending=beasts.find((b,i)=>state.wins[i]&&!state.army[i]);
    let intro='Chaque portail cache un gardien. Retiens l’ordre des runes pour briser son sceau.';
    if(army){
      if(pending)intro='L’Ombre de '+pending.name+' est encore là. Tu peux l’extraire.';
      else if(n)intro=`${n===1?'Une Ombre combat':n+' Ombres combattent'} à tes côtés. Tu gagnes <b>${sum(state.army)*3} XP</b> de plus par victoire en donjon.`;
      else intro='Ta première Ombre t’attend dans la Crypte du givre.';
    }
    return `<p class="gallery-info">${intro}</p>
    <div class="gallery">
    ${beasts.map((b,i)=>{
      const tier=state.army[i],won=state.wins[i]>0,blocked=level()<b.level;
      const price=4*tier;
      const extract=btn('Extraire l’ombre','extract',i,'primary wide');
      let controls,reward;
      if(army){
        reward=tier?`Niveau ${tier} · +${tier*3} XP par victoire en donjon`:won?'Prêt à te rejoindre':`Bats ${b.name} dans son donjon`;
        controls=!won?btn('Voir les donjons','portals','','wide'):!tier?extract:
          tier===10?btn('Niveau max.','boost',i,'wide',true):btn(`Renforcer · ${price} ${icon('gem')}`,'boost',i,'primary wide',state.shards<price);
      }else{
        reward=`+${exp(i)} XP · +${labelGems(gems(i))}`;
        controls=blocked?btn(icon('lock',17)+' Niveau '+b.level+' requis','gate',i,'wide',true):btn('Entrer','gate',i,'wide primary');
      }
      return `<article class="pane beast ${(army?!won:blocked)?'locked':''}" style="--tone:${b.tone}">
        ${portrait(i)}
        <div class="beast-content">
          <div class="eyebrow">${army?b.kind:'Gardien · '+b.name}</div>
          <h2>${army?b.name:b.gate}</h2><p>${reward}</p>
          ${controls}
        </div>
      </article>`;
    }).join('')}
    </div>
    <p class="gallery-hint">${army?'Pour renforcer une Ombre, utilise les cristaux des donjons ou du coffre du jour.':'Quand un gardien tombe, tu peux faire de lui une Ombre.'}</p>`;
  }
  const sigils=['moon','swift','star','rune'];
  const glyph=(n,active=false)=>`<span class="glyph ${active?'lit':''}">${icon(sigils[n],27)}<b>${n+1}</b></span>`;
  function start(i){
    const b=beasts[i];
    if(!b||level()<b.level)return;
    const seq=[];
    while(seq.length<3+i){
      const n=Math.floor(Math.random()*4);
      if(seq[seq.length-1]!==n)seq.push(n);
    }
    fight={i,seq,hits:0,turn:false};study();
  }
  function study(){
    if(!fight)return;
    const {seq,i}=fight;
    fight.hits=0;fight.turn=false;
    popup(beasts[i].gate,`<div class="trial">
      <div class="enemy">${portrait(i)}</div>
      <p>${arrivals[i]}</p><p class="instruction">Retiens l’ordre des runes avant de continuer.</p>
      <div class="pattern">${seq.map((n,j)=>`<div style="--d:${j*.12}s">${glyph(n,true)}</div>`).join('')}</div>
      ${btn('J’ai retenu','ready','','primary wide')}
    </div>`,'battle');
    play('open');
  }
  function ready(){
    if(!fight||fight.turn)return;
    const {seq,i}=fight;fight.turn=true;
    popup('Brise le sceau',`<div class="trial">
      <div class="enemy">${portrait(i)}</div>
      <p>À toi. Touche les ${seq.length} runes dans le même ordre.</p>
      <div class="slots" aria-live="polite">${seq.map(()=>'<i></i>').join('')}</div>
      <div class="keys">${sigils.map((_,n)=>`<button data-act="rune" data-id="${n}" aria-label="Rune ${n+1}">${glyph(n)}</button>`).join('')}</div>
      <button class="link" data-act="study">Revoir la séquence</button>
    </div>`,'battle');
  }
  function hit(n){
    if(!fight?.turn||!modal.open||!$('.keys'))return;
    if(fight.seq[fight.hits]!==n){
      fight.turn=false;play('decline');
      const ordinal=['première','deuxième','troisième','quatrième','cinquième'][fight.hits];
      const missed=fight.hits===fight.seq.length-1?'Il ne te manquait que la dernière rune.':`Tu as raté la ${ordinal} rune.`;
      popup('Le sceau résiste',`<div class="trial"><div class="enemy">${portrait(fight.i)}</div>
        <p>${missed} On réessaie ?</p>
        ${btn('Réessayer','study','','primary wide')}</div>`,'battle');
      return;
    }
    play('hit');
    const slots=$('.slots');
    slots.children[fight.hits].classList.add('filled');
    fight.hits++;
    slots.setAttribute('aria-label',fight.hits+' sur '+fight.seq.length);
    const enemy=$('.enemy');enemy.classList.remove('strike');void enemy.offsetWidth;enemy.classList.add('strike');
    if(fight.hits===fight.seq.length)victory(fight.i);
  }
  function victory(i){
    fight=null;
    newDay();
    const b=beasts[i],before=level(),gain=exp(i),drop=gems(i),bonus=advance(3,9);
    state.wins[i]++;state.xp+=gain+bonus;state.shards+=drop;
    save();render();
    const up=level()-before;
    play(up?'level':'loot');
    popup('Donjon conquis',`<div class="reveal">
      <div class="enemy">${portrait(i)}</div>
      <h3>${b.name} est tombé.</h3>
      ${state.army[i]?'':'<p>Son Ombre est encore là.</p>'}
      <p>+${gain} XP · +${labelGems(drop)} de mana</p>
      ${bonus?`<p>Défi du jour · +${bonus} XP</p>`:''}
      ${up?`<div class="new-level">Niveau ${num(level())} · Rang ${rank()} · +${up*3} points d’attributs</div>`:''}
      ${!state.army[i]?btn('Extraire l’ombre','extract',i,'wide primary'):btn('Continuer','close','','wide primary')}
    </div>`,'battle');
  }
  function extract(i){
    if(!state.wins[i]||state.army[i])return;
    state.army[i]=1;save();render();play('summon');
    popup('Extraction réussie',`<div class="reveal">
      <div class="summon-art">${portrait(i)}<strong>ARISE</strong></div>
      <h3>${beasts[i].name}</h3>
      <p>${vows[i]}</p>
      <p class="new-level">+3 XP par victoire en donjon</p>
      ${btn('Voir mon armée','page','army','wide primary')}
    </div>`,'summoning');
  }
  function boost(i){
    const amount=state.army[i]*4;
    if(!amount||state.shards<amount||state.army[i]>=10)return;
    state.shards-=amount;state.army[i]++;
    save();render();play('level');
    toast(beasts[i].name+' passe au niveau '+state.army[i]+' !');
  }
  function act(a,id){
    const i=Number(id);
    switch(a){
      case 'page':go(id);break;
      case 'info':info();break;
      case 'raise':
        if(points()<1)return;
        state.stats[i]++;save();render();play('quest');break;
      case 'respec':
        state.stats.fill(0);save();modal.close();render();toast('Tu peux redistribuer tes points.');break;
      case 'tower':climb();break;
      case 'arcade':arcade(id);break;
      case 'portals':go('games');$('#portals').scrollIntoView();break;
      case 'chest':chest();break;
      case 'gate':start(i);break;
      case 'ready':ready();break;
      case 'study':study();break;
      case 'rune':hit(i);break;
      case 'extract':extract(i);break;
      case 'boost':boost(i);break;
    }
  }
  modal.addEventListener('close',()=>{if(!modal.open)fight=null});
  return {go,render,act,key(k){if(/^[1-4]$/.test(k))hit(Number(k)-1)}};
})();

// Seule une demande OpenRouter commencée dans cet onglet peut rouvrir la guilde.
if(typeof location!=='undefined'&&location.search){
  Voices.resume().then(session=>{
    if(!session)return;
    Guild.online(session);
    if(inGame)Player.go('chat');else answer(true,true);
    toast('IA en ligne activée. Envoie ton message quand tu veux.');
  }).catch(()=>toast('Connexion OpenRouter interrompue. Tu peux reprendre depuis la guilde.'));
}
