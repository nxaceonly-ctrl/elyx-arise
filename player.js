'use strict';
const Player=(()=>{
  const pages={status:'Statut',quests:'Quêtes',gates:'Donjons',army:'Ombres'};
  const titles={status:'Statut du joueur',quests:'Quêtes quotidiennes',gates:'Donjons',army:'Armée des Ombres'};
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
  const rank=()=>['E','D','C','B','A','S'][Math.min(5,Math.floor((level()-1)/2))];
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
    document.title='ARISE — '+titles[page];
    tabs.innerHTML=Object.entries(pages).map(([k,v])=>`<button data-act="page" data-id="${k}" ${page===k?'aria-current="page"':''}>${icon(k)}${v}</button>`).join('');
    game.innerHTML=`<div class="page-title"><h1>${titles[page]}</h1>
      <div class="totals"><span class="badge-level">Niv. ${num(level())}</span><span title="Cristaux de mana">${icon('gem')} ${state.shards}</span></div></div>`+
      ({status,quests,gates:()=>gallery(false),army:()=>gallery(true)})[page]();
    tick();
  }
  function status(){
    const available=points(),recruits=state.army.filter(Boolean).length;
    const role=['Éveillé','Maître des ombres','Seigneur des ombres','Monarque des ombres'][recruits];
    const gate=[...beasts].reverse().find(g=>g.level<=level());
    return `<div class="status-grid">
      <section class="pane profile">
        <div class="character" aria-hidden="true"></div>
        <div class="profile-top">
          <div class="eyebrow">Chasseur &nbsp; / &nbsp; Rang ${rank()}</div>
          <div class="nickname"><h2>${esc(state.name)}</h2>${cal('rename','Modifier le pseudo','','edit')}</div>
          <p>${role}</p>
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
      <button class="pane shortcut quests-short" data-act="page" data-id="quests">
        <span class="eyebrow">${icon('quests')} Quêtes quotidiennes</span>
        <span class="sub-title">${state.chest?'Tout est fait pour aujourd’hui':complete()===4?'Ton coffre est prêt':complete()===3?'Encore une quête':complete()+' / 4 terminées'}</span>
        ${line(complete(),4)}
      </button>
      <button class="pane shortcut gate-short" data-act="page" data-id="gates">
        ${portrait(beasts.indexOf(gate))}<span class="eyebrow">${icon('gates')} Portail ouvert</span>
        <span class="sub-title">${gate.gate}</span><span class="muted">+${exp(beasts.indexOf(gate))} XP par victoire</span>
      </button>
    </div>`;
  }
  function info(){
    popup('Attributs',`<p>Tu gagnes 3 points par niveau. Tous les deux niveaux, tu changes de rang, jusqu’au rang S.</p>
      <div class="effects">${attributes.map(([name,ic,desc],i)=>`<div>${icon(ic)}<div><b>${name} · +${state.stats[i]}</b><p class="muted">${desc}</p></div></div>`).join('')}</div>
      ${btn('Répartir à nouveau','respec','','wide',!sum(state.stats))}`);
  }
  function quests(){
    const left=4-complete();
    const tip=state.chest?'Ton prochain coffre sera là à minuit.':
      !left?'C’est bon, tu peux l’ouvrir.':
      left===1?'Plus qu’une récompense à récupérer.':
      left===4?'Récupère les quatre récompenses avant minuit pour ouvrir le coffre.':
      'Il te reste '+left+' récompenses à récupérer.';
    return `<div class="quest-grid"><section class="pane tasks">
      <div class="spread"><h2>Entraînement</h2><span class="timer">${icon('clock',17)}<span id="clock"></span></span></div>
      <p class="muted">${complete()===4?'Tu as terminé les quatre quêtes du jour.':'Un objectif à changer ? Clique sur le crayon. Tu as jusqu’à minuit.'}</p>
      ${state.quests.map((q,i)=>{
        const id=esc(q.name),done=q.done===q.goal;
        return `<div class="task">
          <div class="task-title"><div class="task-name"><b>${id}</b>${q.claimed?'':cal('edit','Modifier '+id,i,'edit')}</div>
          <span>${q.done} / ${q.goal} ${esc(q.unit)}</span></div>
          ${line(q.done,q.goal)}
          <div class="task-actions">${q.claimed?`<span class="claimed">${icon('yes')} Récompense reçue</span>`:`
            ${cal('minus','Retirer 1 · '+id,i,'minus',!q.done)}
            ${cal('plus','Ajouter 1 · '+id,i,'plus',done)}
            ${done?btn('Obtenir +'+questGain()+' XP','claim',i,'primary'):btn('Terminer','finish',i)}
          `}</div>
        </div>`;
      }).join('')}
    </section>
    <aside class="pane reward">
      <div class="chest">${icon('chest',65)}</div>
      <h2>Coffre quotidien</h2><p>${complete()} / 4 quêtes accomplies</p>
      <p class="muted">${tip}</p>
      <b class="loot">${icon('gem')} ${labelGems(dailyGems())} de mana</b>
      ${btn(state.chest?'Coffre ouvert':complete()<4?'Verrouillé':'Ouvrir le coffre','chest','','wide primary',state.chest||complete()<4)}
    </aside></div>`;
  }
  function edit(i){
    const q=state.quests[i];if(q.claimed)return;
    popup('Modifier la quête',`<form id="edit-quest">
      <label class="field">Activité<input name="task" required maxlength="28" value="${esc(q.name)}"></label>
      <div class="inputs">
        <label class="field">Objectif<input name="goal" type="number" step="1" min="1" max="9999" required value="${q.goal}"></label>
        <label class="field">Unité<input name="unit" maxlength="8" required value="${esc(q.unit)}"></label>
      </div>
      <label class="field">Progression actuelle<input name="done" type="number" min="0" max="9999" required value="${q.done}"></label>
      <p class="muted">Demain, tu retrouveras le même objectif. Seul le compteur repartira à zéro.</p>
      <button class="choice primary wide" type="submit">Enregistrer</button>
    </form>`);
    const form=$('#edit-quest');
    form.onsubmit=e=>{
      e.preventDefault();
      if(newDay()){modal.close();render();toast('Nouvelles quêtes disponibles.');return}
      const f=form.elements;
      for(const field of [f.task,f.unit]){
        if(!field.value.trim()){field.value='';field.reportValidity();return}
      }
      Object.assign(q,{name:f.task.value.trim(),goal:+f.goal.value,unit:f.unit.value.trim(),done:Math.min(+f.done.value,+f.goal.value)});
      save();modal.close();render();
    };
  }
  function daily(action,i){
    if(newDay()){render();toast('Une nouvelle journée commence.');return}
    const q=state.quests[i];
    if(action==='chest'){
      if(complete()<4||state.chest)return;
      state.chest=true;state.shards+=dailyGems();play('loot');
      popup('Coffre ouvert',`<div class="reveal">${icon('chest',67)}<h3>+${labelGems(dailyGems())}</h3>
        <p>${sum(state.army)?'Tu peux les utiliser pour renforcer tes Ombres.':'Garde-les pour ta première Ombre.'}</p>${btn('Mes Ombres','page','army','primary wide')}</div>`);
    }else{
      if(!q||q.claimed)return;
      if(action==='edit'){edit(i);return}
      if(action==='plus')q.done=Math.min(q.done+1,q.goal);
      if(action==='minus')q.done=Math.max(q.done-1,0);
      if(action==='finish')q.done=q.goal;
      if(action==='claim'&&q.done===q.goal){
        q.claimed=true;
        const before=level();state.xp+=questGain();
        if(level()!==before){
          play('level');
          popup('Niveau supérieur',`<div class="reveal">${icon('swift',55)}<h3>Niveau ${level()} atteint</h3><p>+${questGain()} XP · Tu as ${(level()-before)*3} nouveaux points à répartir.</p>
            ${btn('Continuer','close','','wide primary')}</div>`);
        }else{toast(q.name+' · +'+questGain()+' XP'+(complete()===4?' · Ton coffre est prêt.':''));play('quest')}
      }
    }
    save();render();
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
      if($('#edit-quest')&&modal.open)modal.close();
      render();
    }else tick();
  },1000);
  function gallery(army){
    const n=state.army.filter(Boolean).length;
    const pending=beasts.find((b,i)=>state.wins[i]&&!state.army[i]);
    let intro='Chaque portail cache un gardien. Retiens l’ordre des runes pour briser son sceau.';
    if(army){
      if(pending)intro='L’Ombre de '+pending.name+' est encore là. Tu peux l’extraire.';
      else if(n)intro=`${n===1?'Une Ombre combat':n+' Ombres combattent'} à tes côtés. Tu gagnes <b>${sum(state.army)*3} XP</b> de plus par victoire.`;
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
        reward=tier?`Niveau ${tier} · +${tier*3} XP par victoire`:won?'Prêt à te rejoindre':`Bats ${b.name} dans son donjon`;
        controls=!won?btn('Voir les donjons','page','gates','wide'):!tier?extract:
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
    const b=beasts[i],before=level(),gain=exp(i),drop=gems(i);
    state.wins[i]++;state.xp+=gain;state.shards+=drop;
    save();render();
    const up=level()-before;
    play(up?'level':'loot');
    popup('Donjon conquis',`<div class="reveal">
      <div class="enemy">${portrait(i)}</div>
      <h3>${b.name} est tombé.</h3>
      ${state.army[i]?'':'<p>Son Ombre est encore là.</p>'}
      <p>+${gain} XP · +${labelGems(drop)} de mana</p>
      ${up?`<div class="new-level">Niveau ${num(level())} · +${up*3} points d’attributs</div>`:''}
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
      case 'minus':case 'plus':case 'finish':case 'claim':case 'edit':case 'chest':daily(a,i);break;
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
