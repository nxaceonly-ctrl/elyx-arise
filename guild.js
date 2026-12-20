'use strict';
const Guild=(()=>{
  const cast={yuna:['Yuna','Chasseuse'],kael:['Kaël','Éclaireur'],nyx:['Nyx','Oracle']};
  const face=id=>`<span class="face ${id}" aria-hidden="true"></span>`;
  const drafts={},rounds={};
  const preference='arise.chat.preference';
  let current='yuna',mode='horde',cleanUp=null,refresh=null;
  // Respecter un choix hors ligne après actualisation, sans relancer le téléchargement.
  try{
    const saved=localStorage.getItem(preference);
    if(['story','choose','horde','direct'].includes(saved))mode=saved;
  }catch{}
  function useMode(next){
    mode=next;
    const saved=['story','direct','horde'].includes(next)?next:'choose';
    try{localStorage.setItem(preference,saved)}catch{}
  }
  function html(){
    return `<div class="guild">
      <div class="contacts" role="group" aria-label="Personnages">
        ${Object.entries(cast).map(([id,[name,role]])=>`<button class="contact pane ${id}" data-person="${id}" aria-pressed="${current===id}">
          ${face(id)}<span><b>${name}</b><span>${role}</span></span></button>`).join('')}
      </div>
      <section class="pane chat-window">
        <div class="conversation-head"></div>
        <div id="thread" role="log" aria-label="Conversation"></div>
        <div class="composer">
          <p id="chat-policy" hidden></p>
          <div class="ai-notice" hidden><span role="status" id="notice"></span><button id="interrupt" hidden>Arrêter</button><button type="button" id="other-mode" hidden>Changer de mode</button></div>
          <div class="suggestions"></div>
          <form id="say">
            <input id="chat-input" type="text" autocomplete="off" maxlength="600" required enterkeyhint="send">
            <button type="submit" class="choice primary" id="send-msg" aria-label="Envoyer">${icon('send',21)}</button>
          </form>
          <div class="chat-info"><span id="chat-bonus" role="status"></span><span id="chat-score"></span></div>
        </div>
      </section>
    </div>`;
  }
  function score(){
    const bonus=$('#chat-bonus'),xp=$('#chat-score');
    if(!bonus||!xp)return;
    bonus.textContent=state.rewarded.length<20?'+5 XP par nouveau message · '+state.rewarded.length+'/20':'Bonus du jour obtenu';
    xp.textContent=(state.xp%100)+' / 100 XP';
  }
  function leave(){
    cleanUp?.();cleanUp=null;refresh=null;
  }
  function mount(context,reward){
    const wrapper=$('.chat-window'),head=$('.conversation-head'),thread=$('#thread'),suggestions=$('.suggestions');
    const form=$('#say'),field=$('#chat-input'),send=$('#send-msg'),stop=$('#interrupt');
    let conversation,pending=null,cpu=false,ticker=null;
    function clearTicker(){
      if(ticker!==null)clearInterval(ticker);
      ticker=null;
    }
    function cooldown(){
      const seconds=['direct','horde'].includes(mode)?Voices.waitTime(current,mode):0;
      if(!seconds)return false;
      send.disabled=true;
      const when=seconds<=120?'dans '+seconds+' s':
        seconds<=3600?'dans '+Math.ceil(seconds/60)+' min':
        'le '+new Date(Date.now()+seconds*1000).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
      notice('Limite atteinte. Réessaie '+when+'.',false,true);
      if(ticker===null)ticker=setInterval(()=>{
        if(cooldown())return;
        clearTicker();
        if(!pending){
          notice();send.disabled=false;showChoices();bottom();
        }
      },seconds>3600?60000:1000);
      return true;
    }
    const bottom=()=>thread.scrollTop=thread.scrollHeight;
    function append(m){
      const row=document.createElement('div');
      row.className=m.mine?'line mine':'line';
      row.innerHTML=`${m.mine?'':face(current)}<p dir="auto"></p>`;
      const bubble=row.querySelector('p');
      bubble.textContent=m.text;
      thread.append(row);
      return bubble;
    }
    function notice(text='',cancel=false,other=false){
      $('#other-mode').hidden=!other;
      $('.ai-notice').hidden=!text;
      $('#notice').textContent=text;stop.hidden=!cancel;
    }
    function showChoices(){
      suggestions.replaceChildren();
      suggestions.hidden=!!pending||cooldown();
      if(suggestions.hidden)return;
      const turn=rounds[current]??conversation.round??0;
      const prompts=mode==='story'?conversation.choices:Topics.choices(current,context(),dayKey(),turn);
      for(const text of prompts){
        const b=document.createElement('button');
        b.type='button';b.textContent=text;
        b.onclick=()=>say(text);
        suggestions.append(b);
      }
      if(mode!=='story'){
        const more=document.createElement('button');
        more.className='shuffle';more.type='button';more.textContent='Autres idées';
        more.onclick=()=>{rounds[current]=turn+1;showChoices();play('click')};
        suggestions.append(more);
      }
    }
    function paint(){
      clearTicker();
      const [name,role]=cast[current];
      const label={horde:'IA directe',direct:'OVHcloud',choose:'Choisir',story:'Aventure',local:'IA locale',online:'OpenRouter'}[mode];
      const policy=$('#chat-policy');
      const service={horde:'AI Horde et ses bénévoles reçoivent',direct:'OVHcloud reçoit',online:'OpenRouter et le modèle reçoivent'}[mode];
      policy.hidden=!service;
      policy.textContent=service?service+' tes échanges récents avec '+name+' dans ce mode et, si utile, ta progression. Évite les infos privées.':'';
      field.setAttribute('aria-describedby','chat-policy');
      head.innerHTML=`${face(current)}<h2>${name} <span>${role}</span></h2>
        <button id="chat-mode" type="button" title="Mode de discussion">${label} <span aria-hidden="true">⌄</span></button>
        <button class="clear-chat" type="button" aria-label="Effacer la conversation avec ${name}">Effacer</button>`;
      $('#chat-mode').onclick=()=>openModes();
      $('.clear-chat').onclick=()=>{
        popup('Effacer la conversation ?',`<p>Tu vas effacer tes échanges sur cet appareil avec ${name} et reprendre son histoire au début. Tu gardes toute ton XP.</p>
          <div class="pair"><button data-act="close" class="choice">Annuler</button><button id="forget" class="choice primary">Effacer</button></div>`);
        $('#forget').onclick=()=>{
          cancel();delete drafts[current];delete rounds[current];delete state.chats[current];
          save();modal.close();select(current);
        };
      };
      field.value=drafts[current]||'';
      field.placeholder='Écrire à '+name+'…';
      field.setAttribute('aria-label','Écrire à '+name);
      field.disabled=send.disabled=false;
      thread.replaceChildren();
      conversation.lines.forEach(append);
      showChoices();score();bottom();
    }
    function select(id){
      current=id;
      document.querySelectorAll('.contact').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.person===id)));
      wrapper.className='pane chat-window '+id;
      conversation=state.chats[id];
      if(!conversation){
        const {choices,memo}=Dialogues.start(id,context());
        conversation={lines:[],choices,memo,round:0};
      }
      if(!conversation.lines.length||conversation.day!==dayKey()){
        conversation.lines=[...conversation.lines,{mine:false,text:Topics.greeting(id,context(),dayKey()),via:'greeting'}].slice(-31);
        conversation.day=dayKey();
        conversation.round=0;rounds[id]=0;
        state.chats[id]=conversation;save();
      }
      notice();paint();
    }
    function cancel(){
      if(!pending)return;
      pending=null;Voices.stop();
      if(mode==='local'&&!Voices.ready)mode='choose';
    }
    function openModes(queued=''){
      if(pending){cancel();notice();paint()}
      popup('Mode de discussion',`<div class="modes">
        <button id="horde"><b>IA directe</b><span>Sans compte ni téléchargement. Les bénévoles d’AI Horde peuvent lire ton message, jusqu’à cinq échanges récents de ce mode et, si utile, ta progression. La réponse peut prendre une minute.</span></button>
        <button id="direct"><b>OVHcloud</b><span>En ligne, sans compte ni téléchargement. OVHcloud reçoit ton message et jusqu’à cinq échanges récents de ce mode et, si utile, ta progression. Ton pseudo de profil reste ici. Le nombre de messages par minute est limité.</span></button>
        <button id="scripted"><b>Aventure</b><span>Histoires à choix et énigmes de la guilde. Dialogues écrits, sans IA ni téléchargement.</span></button>
        <button id="on-device"><b>${cpu?'Essayer le processeur':'IA locale'}</b>
          <span>${Voices.ready?'Le modèle est prêt.':'Environ 750 Mo à charger. Wi-Fi conseillé. Le processeur peut être lent.'} Tes messages restent sur cet appareil. Sans compte.</span></button>
        <button id="on-web"><b>OpenRouter</b><span>Facultatif, avec ton propre compte. Modèles gratuits selon disponibilité et quota.</span></button>
        ${Voices.online?'<button id="signout">Déconnecter OpenRouter</button>':''}
        <p class="muted">Les personnages sont fictifs. L’IA peut se tromper.</p></div>`);
      for(const choice of ['direct','horde']){
        $('#'+choice).onclick=()=>{
          useMode(choice);modal.close();notice();paint();
          if(queued)toast('Mode activé. Ton message reste à envoyer.');
        };
      }
      $('#scripted').onclick=()=>{
        useMode('story');modal.close();notice();paint();
        if(queued)toast('Mode aventure activé. Ton message reste à envoyer.');
      };
      $('#on-device').onclick=()=>{modal.close();activate(queued)};
      $('#on-web').onclick=()=>{
        if(Voices.online){useMode('online');modal.close();notice();paint();return}
        popup('IA en ligne',`<div class="modes"><p>OpenRouter et le fournisseur du modèle recevront ton pseudo, ton message, tes échanges récents en ligne avec ce personnage et, si utile, ta progression.</p>
          <p>Les conversations locales restent ici. Évite les infos personnelles. Cliquer sur une suggestion l’envoie aussi.</p>
          <p class="muted">ARISE demande une clé temporaire sur ton compte et utilise uniquement la sélection gratuite. La clé reste en mémoire jusqu’au rechargement. Tu peux la révoquer dans OpenRouter.</p>
          <button id="connect-router" class="choice primary wide">Continuer sur OpenRouter</button>
          <button id="go-back" class="link wide">Retour</button></div>`);
        $('#go-back').onclick=()=>openModes(queued);
        $('#connect-router').onclick=async e=>{
          const button=e.currentTarget;button.disabled=true;
          try{await Voices.connect(current,drafts[current]||'')}
          catch{button.disabled=false;button.textContent='Connexion impossible · Réessayer'}
        };
      };
      if(Voices.online)$('#signout').onclick=()=>{
        Voices.disconnect();mode='choose';modal.close();notice();paint();toast('Session déconnectée.');
      };
    }
    function start(text){
      pending={id:current};showChoices();
      field.disabled=send.disabled=true;
      notice(text,true);return pending;
    }
    async function activate(queued){
      useMode('local');paint();
      const task=start('Chargement du modèle…');
      try{
        await Voices.load(cpu,event=>{
          if(pending===task)notice(event.detail+' '+event.progress+' %',true);
        });
        if(pending!==task)return;
        pending=null;notice();paint();
        if(queued)say(queued);
        else{toast('L’IA locale est prête.');field.focus({preventScroll:true})}
      }catch(e){failure(task,e)}
    }
    function failure(task,e){
      if(task!==pending)return;
      pending=null;
      if(e.cpu)cpu=true;
      if((mode==='local'&&!Voices.ready)||(mode==='online'&&!Voices.online))mode='choose';
      notice(e.message,false,true);paint();
    }
    function commit(text,response,via){
      const feedback=reward(text);
      const mine={mine:true,text,via},theirs={mine:false,text:response.text,via};
      conversation={
        lines:[...conversation.lines,mine,theirs].slice(-31),
        choices:response.choices??conversation.choices,memo:response.memo??conversation.memo,
        day:dayKey(),round:(rounds[current]??conversation.round??0)+1
      };
      rounds[current]=conversation.round;
      state.chats[current]=conversation;
      delete drafts[current];pending=null;
      save();notice();paint();
      if(feedback)$('#chat-bonus').textContent=feedback;
    }
    async function say(input){
      const text=input.trim();
      if(pending||!visible(text)||text.length>600||cooldown())return;
      drafts[current]=text;field.value=text;
      if(mode==='choose'||mode==='local'&&!Voices.ready){openModes(text);return}
      if(mode==='story'){
        commit(text,Dialogues.reply(current,text,context(),conversation.memo),'story');
        return;
      }
      const id=current,via=mode;
      const task=start(cast[id][0]+' écrit…');
      field.value='';
      append({mine:true,text});
      const bubble=append({mine:false,text:'…'});bottom();
      try{
        const answer=await Voices.ask(via,id,context(),conversation.lines,text,event=>{
          if(pending!==task)return;
          if(event.type==='waiting'){
            notice('En attente d’une réponse… Ça peut prendre une minute.',true);
            bottom();return;
          }
          if(event.type!=='partial')return;
          const part=Personas.clean(id,event.text);
          if(part){bubble.textContent=part;bottom()}
        });
        if(task===pending)commit(text,{text:answer},via);
      }catch(e){failure(task,e)}
    }
    $('#other-mode').onclick=()=>openModes();
    stop.onclick=()=>{cancel();notice('Interrompu. Ton message est prêt à être renvoyé.');paint()};
    field.oninput=()=>{drafts[current]=field.value};
    form.onsubmit=e=>{
      e.preventDefault();say(field.value);
      if(!field.disabled&&!modal.open)field.focus({preventScroll:true});
    };
    document.querySelectorAll('.contact').forEach(button=>{
      button.onclick=()=>{
        if(current!==button.dataset.person){
          cancel();play('click');select(button.dataset.person);
        }
      };
    });
    cleanUp=()=>{clearTicker();cancel()};
    refresh=()=>{if(!pending)select(current);else score()};
    select(current);
  }
  function online({id,draft}){
    if(Object.hasOwn(cast,id))current=id;
    if(typeof draft==='string')drafts[current]=draft.slice(0,600);
    useMode('online');
  }
  return {html,mount,leave,online,dailyReset:()=>refresh?.()};
})();

