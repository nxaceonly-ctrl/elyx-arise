'use strict';

const Tower=(()=>{
  // Les lieux tournent indépendamment des épreuves. Chaque tentative tire de nouvelles données.
  const places=['Galerie','Crypte','Nef','Terrasse','Passerelle','Bibliothèque','Brèche','Chambre','Faille','Cour','Flèche','Caverne','Rivière','Forêt','Chapelle','Cité'];
  const lands=['des astres','du givre','aux cent miroirs','des exilés','de la lune rousse','des cendres','des abysses','de la nuit blanche','des lucioles','du dernier roi','des lames brisées','des brumes','des murmures','de l’orage','des serments','des sept portes','du crépuscule'];
  const guardians=['Næros','Séryl','Othrys','Myrka','Astel','Rhûn','Asha','Varun','Ilyas','Lysandre','Morga','Yoren','Sélène'];
  const titles=['le Sans-Visage','la Lame pâle','l’Étoile déchue','le Masque brisé','la Main du vide','le Veilleur','la Griffe de givre','l’Écho','le Dévoreur','le Sceau vivant','l’Œil de minuit'];
  const runes=[['moon','lune'],['swift','éclair'],['gem','cristal'],['star','étoile'],['eye','œil'],['heart','cœur'],['sword','épée'],['mind','flamme']];
  const sigil=(id,size=25)=>`<span class="tw-sigil" role="img" aria-label="${runes[id][1]}">${icon(runes[id][0],size)}</span>`;
  const isBoss=floor=>floor%5===0;
  const bossName=n=>guardians[(n-1)%guardians.length]+' · '+titles[(n-1)%titles.length];
  const nameOf=floor=>isBoss(floor)?bossName(floor/5):
    places[(floor-1)%places.length]+' '+lands[(floor-1)%lands.length];
  const num=n=>n.toLocaleString('fr-FR');
  const ascent=floor=>`Étage ${num(floor)}`;
  const bossFloor=floor=>Math.ceil(floor/5)*5;
  const illustration=`<svg class="tw-city" viewBox="0 0 310 180" aria-hidden="true" fill="none">
    <g stroke="currentColor">
      <circle cx="151" cy="94" r="75" opacity=".34" stroke-dasharray="3 7"/>
      <circle cx="151" cy="94" r="67" opacity=".5"/>
      <circle cx="151" cy="94" r="59" opacity=".25" fill="currentColor"/>
      <path d="M37 121h41m136-33h56M49 73h55m92 52h89M151 7v46M75 91h16m119 0h19" opacity=".6"/>
    </g>
    <path d="M0 180v-35l41-14 3-33 6 36 14 2 5-40 3-6 2-23 4 19 5 6 6 48 10-10 5-29 5 23 14 5 45-18 25 7 11-27 4 31 16-6 5-19 4-28 3 28 4 8 3 24 11-2 2-18 5 17 51 24v30Z" fill="#061432" opacity=".7"/>
    <path d="M89 180l5-25-3-7 11-4 3-27 7 25 6-45-4-7 10-2 4-31 6 30 3-34 7-9 7-34 6 34 8 9 2 34 6-30 4 31 10 2-4 7 6 45 7-25 3 27 11 4-3 7 6 25z" fill="#010a20" stroke="currentColor" stroke-width="1.3"/>
    <path d="M151 10v150m-14-106 14 6 14-6m-50 37 36 12 35-12m-95 57 60 17 59-17M118 99l33 12 33-12m-47-10-6 65m35-65 6 65" stroke="currentColor" opacity=".44"/>
    <path d="M151 4l4 14-4 12-4-12ZM143 68l3 2-1 14-3-2zm16 0-3 2 1 14 3-2zM124 108l4 2-2 22-4-2zm54 0-4 2 2 22 4-2zM140 151l3-23 8-11 8 11 3 23-11 3Z" fill="currentColor"/>
    <path d="M151 121v33" stroke="#f4fcff" stroke-width="2.5"/>
    <path d="M0 176l52-24 34 10 27-2 11 6 44-7 24 6 35-19 17 2 66 27v5H0Z" fill="#020b1e"/>
    <path d="M189 35l7-1 1-7 2 7 7 1-7 2-2 7-1-7zM77 53l5-1 1-4 1 4 5 1-5 1-1 5-1-5zm155 105 3-6 2 5 6 1-6 2-2 6-3-6-4-2z" fill="currentColor"/>
  </svg>`;
  function card(floor,xp,gems){
    const boss=isBoss(floor);
    return `<article class="pane tw-card${boss?' tw-boss':''}">
      <div class="tw-art">${illustration}</div>
      <div class="tw-description">
        <div class="eyebrow">${icon(boss?'army':'rune',18)} ${ascent(floor)} · ${boss?'Boss':trials[trialId(floor,0)][0]}</div>
        <h2>Tour sans fin</h2>
        <p>${nameOf(floor)}</p>
        <div class="tw-road"><span aria-hidden="true">${Array.from({length:5},(_,i)=>
          `<i class="${i+bossFloor(floor)-4<floor?'passed':i+bossFloor(floor)-4===floor?'here':''}"></i>`).join('')}</span>
          ${boss?'Trois sceaux à briser':'Boss à l’étage '+num(bossFloor(floor))}</div>
      </div>
      <div class="tw-reward">
        <span>+${num(xp)} XP &nbsp;·&nbsp; +${num(gems)} ${icon('gem',17)}</span>
        <button class="choice primary" data-act="tower">Gravir la tour</button>
      </div>
    </article>`;
  }

  const roll=n=>Math.floor(Math.random()*n);
  const pick=a=>a[roll(a.length)];
  const range=n=>Array.from({length:n},(_,i)=>i);
  function shuffle(items){
    const a=items.slice();
    for(let i=a.length-1;i>0;i--){
      const j=roll(i+1);
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  // Toutes les réponses numériques proposées sont distinctes et positives ou nulles.
  function numbers(value,extra=[]){
    const candidates=[...new Set([...extra,1,-1,2,-2,3,-3,4,-4,5,-5].map(x=>value+x))].filter(n=>n>=0&&n!==value);
    const options=shuffle([value,...shuffle(candidates).slice(0,3)]);
    return {options,correct:options.indexOf(value)};
  }
  const row=items=>`<div class="tw-row">${items.map(value=>`<span>${value}</span>`).join('')}</div>`;
  function count(d){
    const symbols=shuffle(range(runes.length)).slice(0,4+d);
    const target=symbols.shift(),size=[3,4,4,5,5][d],value=1+roll(size+1);
    const grid=shuffle(range(size*size).map(i=>i<value?target:pick(symbols)));
    const indexes=grid.flatMap((id,i)=>id===target?[i+1]:[]);
    return {
      prompt:`Combien de fois vois-tu ce symbole dans la grille ? ${sigil(target,29)}`,
      visual:`<div class="tw-grid" style="--cells:${size}">${grid.map(n=>sigil(n)).join('')}</div>`,
      hint:'Cherche aux positions '+indexes.join(', ')+' en lisant ligne par ligne.',
      ...numbers(value)
    };
  }
  function series(d){
    const step=1+roll(4+3*d),sign=d>0&&roll(2)?-1:1;
    const start=1+roll(15+5*d)+(sign<0?4*step:0);
    const sequence=range(5).map(i=>start+i*step*sign);
    const missing=d<2?4:roll(5),value=sequence[missing];
    sequence[missing]='?';
    return {
      prompt:'Le même écart sépare chaque nombre du suivant. Lequel manque ?',
      visual:row(sequence),hint:`À chaque pas, ${sign>0?'ajoute':'retire'} ${step}.`,
      ...numbers(value,[step,-step,step+1,-step-1])
    };
  }
  function path(d){
    const moves=[[-1,0,'↑','haut'],[0,1,'→','droite'],[1,0,'↓','bas'],[0,-1,'←','gauche']];
    const start=roll(9),trail=[],positions=[start+1];
    let place=start;
    for(let i=0;i<3+d;i++){
      const r=Math.floor(place/3),c=place%3;
      const move=pick(moves.filter(([dr,dc],j)=>r+dr>=0&&r+dr<3&&c+dc>=0&&c+dc<3&&moves[(j+2)%4]!==trail.at(-1)));
      trail.push(move);
      place+=move[0]*3+move[1];
      positions.push(place+1);
    }
    const others=shuffle(range(9).filter(i=>i!==place));
    const choices=shuffle([place,...others.slice(0,3)]);
    return {
      prompt:`Pars de la case ${start+1}. Avance d’une case par flèche. Où arrives-tu ?`,
      visual:`<div class="tw-grid" style="--cells:3">${range(9).map(i=>`<span class="${i===start?'tw-start':''}">${i+1}</span>`).join('')}</div>
        <div class="tw-arrows" aria-label="${trail.map(m=>m[3]).join(', ')}">${trail.map(m=>m[2]).join(' ')}</div>`,
      hint:'Il fallait suivre ce chemin → '+positions.join(' → ')+'.',
      options:choices.map(n=>n+1),correct:choices.indexOf(place)
    };
  }
  function recall(d){
    const symbols=shuffle(range(8)),length=4+d;
    const seq=symbols.slice(0,length),index=roll(length);
    const options=shuffle([seq[index],...shuffle(seq.filter(x=>x!==seq[index])).slice(0,3)]);
    const question=seq.map((n,i)=>i===index?'?':sigil(n,21));
    return {
      study:row(seq.map(n=>sigil(n,21))),
      prompt:'Quelle rune a disparu ?',
      visual:row(question),
      hint:'La rune masquée était en position '+(index+1)+'.',
      options:options.map(n=>sigil(n,26)),correct:options.indexOf(seq[index])
    };
  }
  function alchemy(d){
    const [a,b]=shuffle(range(8));
    const x=1+roll(5+3*d),y=x+1+roll(4+d);
    const signs=range(3+Math.floor(d/2)).map((_,i)=>i===0?a:i===1?b:pick([a,b]));
    const value=signs.reduce((sum,id)=>sum+(id===a?x:y),0);
    return {
      prompt:'Additionne la valeur des runes de la deuxième ligne.',
      visual:`<div class="tw-values">${sigil(a)} = ${x} &nbsp; &nbsp; ${sigil(b)} = ${y}</div>
        <div class="tw-sum">${signs.map(n=>sigil(n,23)).join('+')}</div>`,
      hint:signs.map(n=>n===a?x:y).join(' + ')+' = '+value+'.',
      ...numbers(value,[x,y,y-x,x-y])
    };
  }
  function mark(d){
    const symbols=shuffle(range(8));
    const seq=symbols.slice(0,3+d);
    const reverse=d>0&&roll(2);
    const expected=reverse?seq.slice().reverse():seq;
    const swaps=shuffle(range(seq.length).flatMap((_,i)=>range(i).map(j=>[i,j]))).slice(0,3);
    const alternatives=swaps.map(([i,j])=>{
      const copy=expected.slice();[copy[i],copy[j]]=[copy[j],copy[i]];return copy;
    });
    const options=shuffle([expected,...alternatives]);
    return {
      prompt:reverse?'Quelle ligne recopie ces runes dans l’ordre inverse ?':'Quelle ligne reproduit exactement cette suite ?',
      visual:row(seq.map(n=>sigil(n,21))),
      hint:reverse?'Pars de la dernière rune et remonte jusqu’à la première.':'Regarde l’ordre des runes de gauche à droite.',
      correct:options.indexOf(expected),wide:true,
      options:options.map(a=>a.map(n=>sigil(n,21)).join(''))
    };
  }
  const trials=[['Observation',count],['Chemin',path],['Mémoire',recall],['Logique',series],['Alchimie',alchemy],['Miroir',mark]];
  // Chaque palier parcourt les six mécaniques. Le dernier sceau reprend la première.
  // Une permutation stable par palier garde la carte fidèle à l’épreuve après rechargement.
  function trialId(floor,stage){
    const tier=Math.floor((floor-1)/5);
    const order=range(trials.length);
    let seed=tier;
    for(let i=order.length-1;i>1&&seed;i--){
      const j=i-seed%i;
      [order[i],order[j]]=[order[j],order[i]];
      seed=Math.floor(seed/i);
    }
    const position=((floor-1)%5+stage)%order.length;
    return (tier+order[position])%order.length;
  }
  let stop=()=>{};
  function open(floor,finish){
    stop();
    const boss=isBoss(floor),rounds=boss?3:1;
    const name=nameOf(floor);
    const difficulty=Math.min(4,Math.floor((floor-1)/10)+(boss?1:0));
    let stage=0,ended=false,task,mode;
    popup(ascent(floor)+(boss?' · Boss':''),`<div class="tw-board${boss?' tw-boss':''}"></div>`,'tw-modal');
    const board=modal.querySelector('.tw-board');
    const active=()=>!ended&&modal.open&&board.isConnected;
    const close=()=>{
      ended=true;
      modal.removeEventListener('keydown',key);
      modal.removeEventListener('close',check);
    };
    function check(){if(!modal.open||!board.isConnected)close()}
    function draw(content){
      board.innerHTML=`<div class="tw-seal">${icon(boss?'army':'gates',29)}
        <div><h3>${name}</h3><span>${trials[trialId(floor,stage)][0]}${boss?' · Sceau '+(stage+1)+' sur 3':''}</span></div></div>
        ${content}`;
      modal.scrollTop=0;
      if(!modal.contains(document.activeElement))board.querySelector('button').focus({preventScroll:true});
    }
    const action=(id,label)=>`<button class="choice primary wide" data-tw="${id}">${label}</button>`;
    function ask(){
      mode='question';
      draw(`<p class="tw-prompt">${task.prompt}</p>${task.visual}
        <div class="tw-choices${task.wide?' tw-wide':''}">${task.options.map((x,i)=>
          `<button data-tw="${i}"><small aria-hidden="true">${i+1}</small>${x}</button>`).join('')}</div>
        ${task.study?'<button class="link wide" data-tw="review">Revoir les runes</button>':''}`);
    }
    function study(){
      mode='study';
      draw(`<p class="tw-prompt">Retiens la place de chaque rune. L’une d’elles va disparaître.</p>${task.study}${action('ready','J’ai retenu')}`);
    }
    function begin(){
      task=trials[trialId(floor,stage)][1](difficulty);
      if(task.study)study();else ask();
    }
    function choose(i){
      if(mode!=='question'||!active())return;
      mode='result';
      if(i!==task.correct){
        play('decline');
        draw(`<p class="tw-prompt" role="status">Le sceau résiste. La bonne réponse était</p>
          <div class="tw-right">${task.options[task.correct]}</div>
          <p class="tw-explain">${task.hint}</p>${action('retry','Réessayer')}`);
      }else if(stage+1===rounds){
        close();
        finish({name});
      }else{
        play('hit');
        draw(`<p class="tw-prompt" role="status">Sceau brisé. ${stage===0?'Encore deux et le passage sera libre.':'Il n’en reste qu’un.'}</p>
          <div class="tw-seals">${range(3).map(i=>icon(i<=stage?'yes':'lock',26)).join('')}</div>${action('next','Sceau suivant')}`);
      }
    }
    function key(e){
      if(!active()||mode!=='question'||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
      const n=/^[1-4]$/.test(e.key)?+e.key:/^Digit[1-4]$/.test(e.code)?+e.code.slice(-1):0;
      if(!n)return;
      e.stopPropagation();e.preventDefault();
      if(!e.repeat)choose(n-1);
    }
    board.addEventListener('click',e=>{
      const button=e.target.closest('button[data-tw]');
      if(!button||!active()||!board.contains(button))return;
      const id=button.dataset.tw;
      if(id==='next'){stage++;begin()}
      else if(id==='ready')ask();
      else if(id==='review')study();
      else if(id==='retry')begin();
      else choose(Number(id));
    });
    modal.addEventListener('keydown',key);
    modal.addEventListener('close',check);
    stop=close;
    begin();
    play('open');
  }
  return {card,open};
})();
