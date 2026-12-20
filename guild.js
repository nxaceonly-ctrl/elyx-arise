'use strict';
const Guild=(()=>{
  const cast={
    yuna:['Yuna','Chasseuse'],
    kael:['Kaël','Éclaireur'],
    nyx:['Nyx','Oracle']
  };
  let current='yuna';
  const face=id=>`<span class="face ${id}" aria-hidden="true"></span>`;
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
          <div class="suggestions"></div>
          <form id="say">
            <input id="chat-input" type="text" autocomplete="off" maxlength="180" required enterkeyhint="send">
            <button type="submit" class="choice primary" aria-label="Envoyer">${icon('send',21)}</button>
          </form>
          <div class="chat-info"><span id="chat-bonus" role="status"></span><span id="chat-score"></span></div>
        </div>
      </section>
    </div>`;
  }
  function dailyReset(){
    const bonus=$('#chat-bonus'),score=$('#chat-score');
    if(!bonus||!score)return;
    const left=20-state.rewarded.length;
    bonus.textContent=left?'+5 XP par nouveau message · '+state.rewarded.length+'/20':'Bonus du jour obtenu';
    score.textContent=(state.xp%100)+' / 100 XP';
  }
  function mount(context,reward){
    const wrapper=$('.chat-window'),head=$('.conversation-head'),thread=$('#thread'),suggestions=$('.suggestions');
    const form=$('#say'),field=$('#chat-input');
    let conversation;
    function append(m){
      const row=document.createElement('div');
      row.className=m.mine?'line mine':'line';
      row.innerHTML=`${m.mine?'':face(current)}<p dir="auto"></p>`;
      row.querySelector('p').textContent=m.text;
      thread.append(row);
      if(thread.children.length>31)thread.firstElementChild.remove();
    }
    function choices(){
      suggestions.replaceChildren();
      for(const text of conversation.choices){
        const b=document.createElement('button');
        b.type='button';b.textContent=text;
        b.onclick=()=>say(text);
        suggestions.append(b);
      }
      thread.scrollTop=thread.scrollHeight;
      dailyReset();
    }
    function select(id){
      current=id;
      const [name,role]=cast[id];
      document.querySelectorAll('.contact').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.person===id)));
      wrapper.className='pane chat-window '+id;
      head.innerHTML=`${face(id)}<h2>${name} <span>${role}</span></h2>
        <button class="clear-chat" type="button" aria-label="Effacer la conversation avec ${name}">Effacer</button>`;
      $('.clear-chat').onclick=()=>{
        popup('Effacer la conversation ?',`<p>Tu vas effacer tes échanges avec ${name} et reprendre son histoire au début. Tu gardes toute ton XP.</p>
          <div class="pair"><button data-act="close" class="choice">Annuler</button><button id="forget" class="choice primary">Effacer</button></div>`);
        $('#forget').onclick=()=>{delete state.chats[id];save();modal.close();select(id)};
      };
      field.value='';field.placeholder='Écrire à '+name+'…';
      field.setAttribute('aria-label','Écrire à '+name);
      conversation=state.chats[id];
      if(!conversation){
        const {text,choices,memo}=Dialogues.start(id,context());
        conversation={lines:[{mine:false,text}],choices,memo};
      }
      thread.replaceChildren();
      conversation.lines.forEach(append);
      choices();
    }
    function say(input){
      const text=input.trim();
      if(!visible(text)||text.length>180)return;
      const response=Dialogues.reply(current,text,context(),conversation.memo);
      const feedback=reward(text);
      const mine={mine:true,text},theirs={mine:false,text:response.text};
      conversation={
        lines:[...conversation.lines,mine,theirs].slice(-31),
        choices:response.choices,memo:response.memo
      };
      state.chats[current]=conversation;
      save();
      append(mine);append(theirs);choices();
      if(feedback)$('#chat-bonus').textContent=feedback;
    }
    form.onsubmit=e=>{
      e.preventDefault();say(field.value);field.value='';field.focus({preventScroll:true});
    };
    document.querySelectorAll('.contact').forEach(button=>{
      button.onclick=()=>{if(current!==button.dataset.person){play('click');select(button.dataset.person)}};
    });
    select(current);
  }
  return {html,mount,dailyReset};
})();
