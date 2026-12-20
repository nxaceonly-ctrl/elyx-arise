'use strict';
// Fichiers classiques pour rendre l’application utilisable aussi depuis un dossier local.
const $ = s => document.querySelector(s);
const paths = {
  games:'M7 6h10c2 0 3 2 3.5 4l1.5 7a2.3 2.3 0 0 1-4 2l-3-3H9l-3 3a2.3 2.3 0 0 1-4-2l1.5-7Q4 6 7 6ZM6 11h4m-2-2v4m7-1h.2M18 10h.2',
  chat:'M4 3h16q1 0 1 1v12q0 1-1 1h-9l-6 4v-4H4q-1 0-1-1V4q0-1 1-1ZM7 8h10M7 12h6',
  send:'M3 3l18 9-18 9 2-9ZM5 12h16',
  sound: 'M11 4 5 9H2v6h3l6 5Zm4 5a4.5 4.5 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  mute: 'M11 4 5 9H2v6h3l6 5Zm5 5 6 6m0-6-6 6',
  expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  shrink:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
  gear:'M10 2h4l.7 2.6 2 .97 2.5-.94 2 3.46-1.91 1.94v3.94l1.91 1.94-2 3.46-2.5-.94-2 .97L14 22h-4l-.7-2.6-2-.97-2.5.94-2-3.46 1.91-1.94v-3.94L2.8 8.09l2-3.46 2.5.94 2-.97zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
  x:'M5 5l14 14m0-14L5 19',yes:'m4 12 5 5L20 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  edit:'m4 16 13-13 4 4L8 20l-5 1ZM14 6l4 4',
  status:'M12 2c2 2 6 3.5 9 4v5c0 5-4 9-9 11-5-2-9-6-9-11V6c3-.5 7-2 9-4Zm0 5-3 5 3 4 3-4Z',
  quests:'M16 5h4v16H4V5h4m0-2h8v4H8ZM8 12h8m-8 4h5',
  gates:'M2 21h20M4 21V10c0-4 6-7 8-8 2 1 8 4 8 8v11m-12 0V11c0-2 4-5 4-5s4 3 4 5v10M12 12v4',
  army:'M4 8 2 4l7 4 3-6 3 6 7-4-2 4-1 8-7 6-7-6Zm3 3 3 2m4 0 3-2m-5 5v5',
  gem:'m12 2 8 8-8 12-8-12zm0 0 3 8-3 12-3-12Zm-8 8h16',
  sword:'M3 21l6-6m-4-3 7 7M8 13 18 3l3-.2-.2 3.2L11 16',
  swift:'m14 2-11 12h8l-1 8 11-13h-8Z',
  heart:'M12 21S2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-10 13-10 13Zm-8-9h5l2-3 2 6 2-3h5',
  eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  mind:'M12 2c0 4 7 7 7 12a7 7 0 0 1-14 0c0-2 1-5 3-7l1 4c2-2 3-6 3-9Zm0 11c0 1-3 3-3 5a3 3 0 0 0 6 0c0-2-3-4-3-5Z',
  chest:'M3 12V8l3-4h12l3 4v4M3 12v8h18v-8M3 12h7v3h4v-3h7M8 4v8m8-8v8',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.5',
  moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
  star:'m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z',
  rune:'M12 2 5 9l7 7 7-7ZM5 15l7 7 7-7M12 2v14'
};
function icon(id,size=20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
}
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const play = key => window.Sonorite?.play(key);
const dayKey = (d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
const key = 'arise.player.v1';
const dailyGoals=[1,1,3,1];
const freshQuests=()=>dailyGoals.map(goal=>({goal,done:0,claimed:false}));
const visible=s=>typeof s==='string'&&/[^\s\p{C}\p{M}\u2800\u3164\uffa0]/u.test(s);
const defaults = () => ({
  version:2,name:'',entered:false,sound:false,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,
  xp:0, stats:[0,0,0,0,0], shards:0,wins:[0,0,0],army:[0,0,0],
  day:dayKey(),chest:false,quests:freshQuests(),
  played:[0,0],won:[0,0],chats:{},rewarded:[]
});
function restore(s) {
  const num=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9;
  const list=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(num);
  const str=(v,n)=>typeof v==='string'&&v.length<=n&&visible(v);
  if(!s||![1,2].includes(s.version)||!str(s.day,20)||
      !(str(s.name,20)||(!s.entered&&s.name===''))||
      ![s.sound,s.reduce,s.entered,s.chest].every(b=>typeof b==='boolean')||
      !num(s.xp)||!num(s.shards)||!list(s.stats,5)||s.stats.reduce((a,b)=>a+b,0)>3*(1+Math.floor(s.xp/100))||
      !list(s.wins,3)||!list(s.army,3)||!s.army.every((v,i)=>v<=10&&(!v||s.wins[i]))||
      !Array.isArray(s.quests)||s.quests.length!==4||
      !s.quests.every(q=>q&&num(q.goal)&&q.goal>0&&num(q.done)&&q.done<=q.goal&&typeof q.claimed==='boolean'&&(!q.claimed||q.done===q.goal))||
      (s.chest&&!s.quests.every(q=>q.claimed)))return null;
  if(s.version===1){
    // L’ancien pseudo était automatique. Seuls les pseudos personnalisés sont confirmés.
    const entered=s.entered&&s.name.trim()!=='Lima';
    const next=defaults();
    for(const k of ['sound','reduce','xp','stats','shards','wins','army','day','chest'])next[k]=s[k];
    if(entered){next.entered=true;next.name=s.name.trim()}
    if(s.chest)next.quests.forEach(q=>{q.done=q.goal;q.claimed=true});
    return next;
  }
  const record=obj=>obj&&typeof obj==='object'&&!Array.isArray(obj);
  const safeMemo=m=>record(m)&&!m.memo&&[m.turns,m.hellos,m.lost,m.scene,m.path,m.end,m.riddle,m.misses,m.solved].every(num)&&
    m.scene<=4&&m.path<=3&&m.end<=1&&m.riddle<=8&&typeof m.solving==='boolean'&&
    typeof m.feeling==='string'&&typeof m.topic==='string'&&JSON.stringify(m).length<4096;
  const safeChat=c=>record(c)&&safeMemo(c.memo)&&
    Array.isArray(c.choices)&&c.choices.length<=5&&c.choices.every(t=>str(t,120))&&
    Array.isArray(c.lines)&&c.lines.length<=31&&c.lines.every(m=>m&&typeof m.mine==='boolean'&&str(m.text,m.mine?180:900));
  if(!list(s.played,2)||!list(s.won,2)||s.won.some((v,i)=>v>s.played[i])||
      !s.quests.every((q,i)=>q.goal===dailyGoals[i])||
      !Array.isArray(s.rewarded)||s.rewarded.length>20||!s.rewarded.every(t=>str(t,600))||
      !record(s.chats)||!Object.entries(s.chats).every(([id,c])=>['yuna','kael','nyx'].includes(id)&&safeChat(c)))return null;
  if(!s.entered)s.name='';
  return s;
}
let state=defaults(),storageOK=true;
try{
  state=restore(JSON.parse(localStorage.getItem(key)))||state;
}catch{storageOK=false}

let toastId;
function toast(message){
  const t=$('#toast');
  t.textContent=message;
  t.classList.add('show');
  clearTimeout(toastId);
  toastId=setTimeout(()=>t.classList.remove('show'),3100);
}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state));storageOK=true}
  catch{storageOK=false;toast('Stockage indisponible. Exporte ta progression depuis les paramètres.')}
}
function newDay(){
  if(state.day===dayKey())return false;
  state.day=dayKey();state.chest=false;
  state.quests=freshQuests();state.rewarded=[];
  save();return true;
}
newDay();
const entry=$('#entry'), invitation=$('#invitation'), game=$('#game'),modal=$('#modal'),tabs=$('#tabs');
const message=$('#message'), initialText=message.innerHTML;
let inGame=false,transitioning=false;
function setIcon(button,id,label){
  button.innerHTML=icon(id);
  button.title=label;
  button.setAttribute('aria-label',label);
}
function soundUI(){
  setIcon($('#sound'),state.sound?'sound':'mute',state.sound?'Couper le son':'Activer le son');
  $('#sound').classList.toggle('on',state.sound);
}
function soundToggle(){
  const wanted=!state.sound;
  state.sound=!!window.Sonorite?.set(wanted);
  if(wanted&&!state.sound) toast('Son indisponible dans ce navigateur.');
  if(state.sound)play('open');
  soundUI();save();
}
function fullUI(){
  const out=!!(document.fullscreenElement||document.webkitFullscreenElement);
  setIcon($('#full'),out?'shrink':'expand',out?'Quitter le plein écran':'Plein écran');
}
async function fullscreen(){
  const root=document.documentElement;
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  }catch{toast('Le plein écran est bloqué dans cette fenêtre.')}
}
$('#full').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
document.addEventListener('fullscreenchange',fullUI);
document.addEventListener('webkitfullscreenchange',fullUI);
fullUI();soundUI();$('#settings').innerHTML=icon('gear');
if(state.sound){
  const resume=()=>{if(state.sound)window.Sonorite?.set(true)};
  window.addEventListener('pointerdown',resume,{once:true});
  window.addEventListener('keydown',resume,{once:true});
}

// Pluie oblique et petites ondes sur les marches du temple.
const rain=(()=>{
  const canvas=$('#rain'),g=canvas.getContext('2d');
  if(!g)return ()=>{};
  let w,h,streaks=[],ripples=[],raf,last=0;
  const make=()=>({
    x:Math.random()*(w+70),y:Math.random()*h,depth:.3+Math.random()*.7,
    speed:420+Math.random()*270
  });
  const splash=()=>({
    x:w*(.16+Math.random()*.68), y:h*(.93+Math.random()*.068),
    radius:Math.min(w/30,21)*(.45+Math.random()), age:0,duration:.48+Math.random()*.6
  });
  function resize(){
    w=innerWidth;h=innerHeight;
    const dpr=Math.min(devicePixelRatio||1,1.5);
    canvas.width=w*dpr;canvas.height=h*dpr;g.setTransform(dpr,0,0,dpr,0,0);
    streaks=Array.from({length:Math.min(190,Math.ceil(w*h/6900))},make);
    ripples=Array.from({length:Math.ceil(w/100)},()=>({...splash(),age:Math.random()}));
  }
  function draw(now){
    raf=requestAnimationFrame(draw);
    if(now-last<30)return;
    const dt=Math.min(.07,(now-last)/1000);last=now;
    g.clearRect(0,0,w,h);
    g.strokeStyle='#a1dfff';
    const slant=w>h?.24:.19;
    for(const p of streaks){
      const step=dt*p.depth*p.speed;
      p.x-=step*slant;p.y+=step;
      if(p.y>h||p.x<0){Object.assign(p,make());p.y=-4}
      const len=p.speed*p.depth*.033;
      g.lineWidth=p.depth*.75;g.globalAlpha=p.depth*.36;
      g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+len*slant,p.y-len);g.stroke();
    }
    for(const r of ripples){
      r.age+=dt;
      if(r.age>=r.duration)Object.assign(r,splash());
      const t=r.age/r.duration;
      g.globalAlpha=.48*Math.pow(1-t,1.4);
      g.lineWidth=.85;
      g.beginPath();g.ellipse(r.x,r.y,r.radius*t,r.radius*t*.15,0,0,Math.PI*2);g.stroke();
    }
  }
  function update(){
    cancelAnimationFrame(raf);
    canvas.hidden=state.reduce;
    if(!state.reduce&&!document.hidden)raf=requestAnimationFrame(draw);
  }
  resize();addEventListener('resize',resize);document.addEventListener('visibilitychange',update);
  return update;
})();
function motion(){
  document.documentElement.classList.toggle('still',state.reduce);
  document.documentElement.classList.toggle('motion',!state.reduce);rain();
}
motion();
const popup=(title,body,cls='')=>{
  modal.className=cls;
  modal.innerHTML=`<div class="modal-head"><h2 id="modal-title">${title}</h2><button class="tool" aria-label="Fermer" data-act="close">${icon('x')}</button></div>${body}`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
};
modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const b=modal.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close();
});
function settings(focusName){
  popup('Paramètres',`<form id="options">
    <label class="field" ${state.entered?'':'hidden'}>Pseudo du chasseur<input name="name" value="${esc(state.name)}" maxlength="20" ${state.entered?'required':'disabled'} autocomplete="off"></label>
    <label class="toggle">Ambiance et effets sonores<input type="checkbox" name="sound" ${state.sound?'checked':''}></label>
    <label class="toggle">Animations réduites<input type="checkbox" name="reduce" ${state.reduce?'checked':''}></label>
    <button class="choice primary wide" type="submit">Enregistrer</button>
    </form>
    <div class="data-section"><h3>Progression</h3>
      <p class="muted">${storageOK?'Ta partie et tes conversations sont enregistrées dans ce navigateur. L’export inclut tes messages.':'Stockage bloqué. Exporte ta partie avant de fermer.'}</p>
      <div class="data-row"><button data-act="export">Exporter</button><button data-act="import">Importer</button></div>
      <input type="file" id="file" accept=".json,application/json" hidden>
      <p id="file-note" role="status"></p>
    </div>
    ${inGame?'<button data-act="home" class="link wide">Revoir l’ouverture</button>':''}`);
  const form=$('#options');
  if(focusName){form.elements.name.focus();form.elements.name.select()}
  form.elements.name.oninput=e=>e.target.setCustomValidity('');
  form.onsubmit=e=>{
    e.preventDefault();
    const f=form.elements;
    if(state.entered&&!visible(f.name.value)){f.name.setCustomValidity('Choisis un pseudo.');f.name.reportValidity();return}
    if(state.entered)state.name=f.name.value.trim();
    if(f.sound.checked!==state.sound)soundToggle();
    state.reduce=f.reduce.checked;motion();save();modal.close();
    if(inGame)Player.render();else greeting();
    toast('C’est enregistré.');
  };
  $('#file').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{
      if(f.size>400000)throw Error();
      const raw=restore(JSON.parse(await f.text()));
      if(!raw)throw Error();
      if(!modal.open||!form.isConnected)return;
      popup('Importer la partie',`<p>La progression de <b>${esc(raw.name||'ce joueur')}</b> (niveau ${1+Math.floor(raw.xp/100)}) remplacera ta progression actuelle dans ce navigateur.</p>
        <div class="pair"><button data-act="settings" class="choice">Annuler</button><button id="confirm-load" class="choice primary">Importer</button></div>`);
      $('#confirm-load').onclick=()=>{
        state=raw;newDay();save();location.reload();
      };
    }catch{if($('#file-note'))$('#file-note').textContent='Fichier invalide. Choisis une sauvegarde ARISE au format JSON.'}
    e.target.value='';
  };
}
function download(){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));
  a.download='ARISE-'+dayKey()+'.json';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function greeting(){
  if(!state.entered){message.innerHTML=initialText;return}
  newDay();
  const claimed=state.quests.filter(q=>q.claimed).length;
  const unclaimed=state.wins.findIndex((wins,i)=>wins&&!state.army[i]);
  let prompt='On reprend là où tu en étais&nbsp;?';
  if(unclaimed!==-1)prompt='Une Ombre t’attend. On y retourne&nbsp;?';
  else if(claimed===4&&!state.chest)prompt='Ton coffre est prêt. On l’ouvre&nbsp;?';
  else if(claimed===3)prompt='Plus qu’une quête. On la termine&nbsp;?';
  else if(state.army[0])prompt='Sköll t’attend. On y va&nbsp;?';
  message.innerHTML=`Te revoilà, <strong>${esc(state.name)}</strong>.<br>${prompt}`;

}
greeting();
const identity=$('#identity'),pseudo=$('#pseudo');
function identify(show){
  identity.hidden=!show;
  message.hidden=$('#invitation-actions').hidden=show;
  $('#headline span').textContent=show?'Identification':'Notification';
  invitation.setAttribute('aria-describedby',show?'call-name':'message');
  if(show){
    play('open');pseudo.focus();
  }else{
    pseudo.value='';pseudo.setCustomValidity('');
  }
}
pseudo.oninput=()=>pseudo.setCustomValidity('');
identity.onsubmit=e=>{
  e.preventDefault();
  if(transitioning||identity.hidden||inGame)return;
  if(!visible(pseudo.value)){
    pseudo.setCustomValidity('Choisis un pseudo.');pseudo.reportValidity();return;
  }
  state.name=pseudo.value.trim();
  pseudo.blur();
  answer(true);
};
function home(){
  identify(false);
  modal.close();inGame=false;
  tabs.hidden=game.hidden=true;entry.hidden=false;$('#wake').hidden=true;
  document.body.classList.remove('playing','entering');
  document.title='ARISE — L’Éveil';
  window.scrollTo(0,0);greeting();
  invitation.hidden=false;invitation.classList.remove('leave');
  invitation.style.display='none';void invitation.offsetWidth;invitation.style.display='';
  play('open');
}
function answer(yes){
  if(transitioning||inGame||invitation.hidden)return;
  if(!identity.hidden&&!yes){identify(false);$('[data-act="accept"]').focus();return}
  if(yes&&!state.entered&&!state.name){identify(true);return}
  transitioning=true;invitation.classList.add('leave');play(yes?'accept':'decline');
  if(yes)document.body.classList.add('entering');
  setTimeout(()=>{
    transitioning=false;invitation.hidden=true;
    if(yes){
      newDay();
      let destination='status';
      if(state.entered){
        const claimed=state.quests.filter(q=>q.claimed).length;
        if(state.wins.some((wins,i)=>wins&&!state.army[i]))destination='army';
        else if(claimed>=3&&!state.chest)destination='quests';
      }
      state.entered=true;save();
      entry.hidden=true;game.hidden=tabs.hidden=false;inGame=true;
      document.body.classList.add('playing');
      Player.go(destination);
      setTimeout(()=>document.body.classList.remove('entering'),360);
    }else{
      $('#wake').hidden=false;
    }
  },state.reduce?0:405);
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button[data-act]');
  if(!el||el.disabled||transitioning)return;
  const a=el.dataset.act;
  if(!['accept','decline','sound','home','rune'].includes(a))play('click');
  switch(a){
    case 'sound':soundToggle();break;
    case 'full':fullscreen();break;
    case 'settings':settings(false);break;
    case 'rename':settings(true);break;
    case 'home':home();break;
    case 'accept':answer(true);break;
    case 'back':case 'decline':answer(false);break;
    case 'close':modal.close();break;
    case 'export':download();break;
    case 'import':$('#file')?.click();break;
    default:if(inGame)Player.act(a,el.dataset.id);
  }
});
document.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(modal.open){if(inGame)Player.key(e.key);return}
  if(!inGame){
    if(e.key==='Escape')answer(false);
    if(e.key==='Enter'&&identity.hidden&&document.activeElement===document.body)invitation.hidden?home():answer(true);
  }
});
