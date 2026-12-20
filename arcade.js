'use strict';

const Arcade = (() => {
  let stop = () => {};

  // Une session est liée à sa fenêtre. Une fermeture ou un autre jeu annule les tours en attente.
  function open(id, finish) {
    if (id !== 'stones' && id !== 'runes') return;
    stop();
    popup(id === 'stones' ? 'Les 12 pierres' : 'La rune intruse', '<section class="arc-board"></section>', 'arc-modal');
    const board = modal.querySelector('.arc-board');
    let timer, ended = false;
    const active = () => !ended && modal.open && board.isConnected;

    function close() {
      ended = true;
      clearTimeout(timer);
      modal.removeEventListener('close', onClose);
      modal.removeEventListener('keydown', onKey);
    }
    const onClose = () => { if (!modal.open || !board.isConnected) close(); };
    function after(delay, callback) {
      clearTimeout(timer);
      timer = setTimeout(() => active() ? callback() : close(), delay);
    }
    function result(won, text) {
      if (!active()) return;
      close();
      finish({won, text});
    }

    const choose = id === 'stones' ? stones(board, after, result) : runes(board, after, result);
    function onKey(e) {
      if (!active() || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
      // Sur les claviers AZERTY, la rangée numérique fonctionne aussi sans Maj.
      const k = /^[1-9]$/.test(e.key) ? +e.key : /^Digit[1-9]$/.test(e.code) ? +e.code.slice(-1) : 0;
      if (!k || k > (id === 'stones' ? 3 : 9)) return;
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) choose(k);
    }
    board.addEventListener('click', e => {
      const button = e.target.closest('button[data-arc]');
      if (button && !button.disabled && active()) choose(+button.dataset.arc);
    });
    modal.addEventListener('keydown', onKey);
    modal.addEventListener('close', onClose);
    // Au rejeu, la fenêtre est déjà ouverte et son ancien bouton a disparu.
    if (!modal.contains(document.activeElement)) board.querySelector('button').focus({preventScroll:true});
    stop = close;
  }

  const crystal = `<span class="arc-stone"><svg viewBox="0 0 42 60" fill="none" aria-hidden="true">
    <path d="M3 19 23 2l16 16-6 28-14 12L5 44Z" fill="#168ced" stroke="#7cfaff" stroke-width="1.5"/>
    <path d="M3 19 23 2l-9 24Z" fill="#a4faff"/>
    <path d="m23 2 4 21-13 3Z" fill="#5cdeff"/>
    <path d="m23 2 16 16-12 5Z" fill="#dbffff"/>
    <path d="m39 18-6 28-6-23Z" fill="#2169e8"/>
    <path d="m27 23 6 23-14 12Z" fill="#123589"/>
    <path d="m14 26 13-3-8 35Z" fill="#36c8ff"/>
    <path d="m3 19 11 7 5 32L5 44Z" fill="#0f57b0"/>
    <path d="M3 19l11 7 13-3 12-5M23 2l-9 24 5 32" stroke="#ebffff" stroke-width="1.2"/>
  </svg></span>`;

  function noctisMove(left) {
    const choices = [1, 2, 3].filter(n => n < left);
    if (!choices.length) return 1;
    const target = (left - 1) % 4;
    if (target && (left < 6 || Math.random() < .76)) return target;
    return choices[Math.floor(Math.random() * choices.length)];
  }

  function stones(board, after, result) {
    board.innerHTML = `
      <div class="arc-rival">
        <span class="arc-face" aria-hidden="true"><span class="portrait p1"></span></span>
        <div><b>Noctis</b><p class="arc-speech">« Je te laisse commencer. »</p></div>
      </div>
      <p class="arc-rule">À tour de rôle, prends 1, 2 ou 3 pierres. Celui qui prend <strong>la dernière</strong> a perdu.</p>
      <div class="arc-info" aria-live="polite" aria-atomic="true">
        <span class="arc-turn">À toi de jouer</span><strong class="arc-left">12 pierres</strong>
      </div>
      <div class="arc-stones" aria-hidden="true">${crystal.repeat(12)}</div>
      <div class="arc-picks">${[1,2,3].map(n => `<button type="button" class="choice" data-arc="${n}" aria-label="Prendre ${n} pierre${n > 1 ? 's' : ''}">${icon('gem',18)}${n}</button>`).join('')}</div>
    `;
    const speech = board.querySelector('.arc-speech');
    const turn = board.querySelector('.arc-turn');
    const leftText = board.querySelector('.arc-left');
    const gems = board.querySelectorAll('.arc-stone');
    const buttons = board.querySelectorAll('button');
    let left = 12, waiting = false, focusWasOnPick = false;

    function take(n, opponent) {
      const previous = left;
      left -= n;
      for (let i = left; i < previous; i++) gems[i].classList.add(opponent ? 'arc-theirs' : 'arc-yours');
      leftText.textContent = left + (left === 1 ? ' pierre' : ' pierres');
      play(opponent ? 'hit' : 'click');
      if (opponent) {
        speech.textContent = left === 0 ? '« Tu m’as bien eu. »' :
          left === 1 ? '« Je t’en ai laissé une. »' :
          left === 5 ? '« Cinq… À toi de voir. »' :
          left <= 4 ? '« Je crois que tu m’as coincé. »' :
          left === 9 ? '« Tu vois le piège ? »' : '« Tu comptes encore ? »';
      }
      if (!left) {
        turn.textContent = opponent ? 'Noctis a pris la dernière.' : 'Tu as pris la dernière.';
        after(700, () => result(opponent, opponent ? 'Tu as forcé Noctis à prendre la dernière pierre.' : 'La dernière pierre était pour toi. Noctis gagne cette manche.'));
        return;
      }
      if (!opponent) {
        turn.textContent = 'Noctis réfléchit…';
        after(state.reduce ? 430 : 740, () => take(noctisMove(left), true));
        return;
      }
      waiting = false;
      turn.textContent = 'Noctis en a pris ' + n + '. À toi !';
      buttons.forEach((b, i) => { b.disabled = i >= left; });
      if (focusWasOnPick && !modal.contains(document.activeElement)) buttons[0].focus({preventScroll:true});
    }

    return n => {
      if (waiting || n < 1 || n > Math.min(3, left)) return;
      waiting = true;
      focusWasOnPick = board.contains(document.activeElement);
      buttons.forEach(b => { b.disabled = true; });
      take(n, false);
    };
  }

  // Les six paires passent de silhouettes différentes à des détails dans les traits.
  const pairs = [
    [['lune','M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z'],['étoile','M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z']],
    [['flèche vers le haut','M12 22V2L4 10M12 2l8 8M7 15l5-5 5 5'],['flèche vers le bas','M12 2v20l-8-8M12 22l8-8M7 9l5 5 5-5']],
    [['double losange','M12 2 22 12 12 22 2 12ZM12 8 8 12 12 16 16 12Z'],['losange barré','M12 2 22 12 12 22 2 12ZM6 12h12']],
    [['branche à gauche','M12 22V2M5 5l7 6 7-6M6 13l6 5'],['branche à droite','M12 22V2M5 5l7 6 7-6M18 13l-6 5']],
    [['œil à la pupille verticale','M2 12Q12-2 22 12 12 26 2 12Zm10-3v6'],['œil à la pupille horizontale','M2 12Q12-2 22 12 12 26 2 12ZM9 12h6']],
    [['croix ouverte en haut','M9 5H5v14h14V5h-4M7 7l10 10M7 17 17 7'],['croix ouverte en bas','M9 19H5V5h14v14h-4M7 7l10 10M7 17 17 7']]
  ];

  function runes(board, after, result) {
    const goal = 4;
    let round = 0, score = 0, target = 0, waiting = false;
    board.innerHTML = `
      <p class="arc-rule">Une rune est différente des huit autres. Trouve-la au moins <strong>${goal} fois sur ${pairs.length}</strong> pour gagner.</p>
      <div class="arc-info"><span class="arc-round"></span><strong class="arc-score"></strong></div>
      <div class="arc-progress" aria-hidden="true">${'<i></i>'.repeat(pairs.length)}</div>
      <div class="arc-tiles">${Array.from({length:9}, (_,i) => `<button type="button" data-arc="${i+1}"></button>`).join('')}</div>
      <p class="arc-answer" aria-live="polite" aria-atomic="true"></p>`;
    const tiles = board.querySelectorAll('button');
    const progress = board.querySelectorAll('.arc-progress i');
    const answer = board.querySelector('.arc-answer');
    const count = board.querySelector('.arc-round');
    const points = board.querySelector('.arc-score');
    function show() {
      const normal = Math.floor(Math.random() * 2);
      target = 1 + Math.floor(Math.random() * 9);
      waiting = false;
      count.textContent = 'Manche ' + (round+1) + ' / ' + pairs.length;
      points.textContent = 'Score ' + score + ' / ' + pairs.length;
      answer.textContent = 'Touche l’intruse ou tape son numéro.';
      tiles.forEach((b,i) => {
        const [title,path] = pairs[round][i+1 === target ? 1-normal : normal];
        b.className = '';
        b.removeAttribute('aria-disabled');
        b.setAttribute('aria-label', 'Rune ' + (i+1) + ', ' + title);
        b.innerHTML = `<span>${i+1}</span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
      });
    }
    show();
    return n => {
      if (waiting || n < 1 || n > 9) return;
      waiting = true;
      const correct = n === target;
      if (correct) score++;
      play(correct ? 'quest' : 'decline');
      progress[round].className = correct ? 'arc-hit' : 'arc-miss';
      points.textContent = 'Score ' + score + ' / ' + pairs.length;
      tiles.forEach(b => b.setAttribute('aria-disabled','true'));
      tiles[target-1].className = 'arc-hit';
      if (!correct) tiles[n-1].className = 'arc-miss';
      answer.textContent = correct ? 'Bien vu ! C’était la ' + target + '.' : 'L’intruse était la ' + target + '.';
      round++;
      after(correct ? 600 : 1050, () => {
        if (round < pairs.length) return show();
        const text = score === pairs.length ? 'Un sans-faute ! Les six runes sont à toi.' :
          score === 0 ? 'Les six intruses t’ont échappé. Prends ton temps au prochain essai.' :
          score + (score === 1 ? ' intruse repérée' : ' intruses repérées') + ' sur ' + pairs.length + '.';
        result(score >= goal, text);
      });
    };
  }
  return {open};
})();
