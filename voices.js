'use strict';
// L’IA locale tourne dans un Worker. Seul un envoi du joueur contacte le service de dialogue choisi.
const Voices=(()=>{
  let worker=null,ready=false,task=null,token='';
  const authStorage='arise.router.request';
  const base='https://openrouter.ai/api/v1/';
  const encode=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const nonce=()=>encode(crypto.getRandomValues(new Uint8Array(32)));
  function dispose(){
    if(worker)worker.terminate();
    worker=null;ready=false;
  }
  function stop(){
    if(!task)return;
    const pending=task;task=null;
    clearTimeout(pending.timer);
    if(pending.remote)pending.remote.abort();
    else dispose();
    pending.reject(new Error('Interrompu.'));
  }
  function local(data,onEvent){
    if(task)return Promise.reject(new Error('Une réponse est déjà en cours.'));
    return new Promise((resolve,reject)=>{
      if(!worker)worker=new Worker('./local-model.js?v=3',{type:'module'});
      const request=task={reject};
      const fail=(detail,cpu=false)=>{
        if(task!==request)return;
        task=null;clearTimeout(request.timer);dispose();
        reject(Object.assign(new Error(detail),{cpu}));
      };
      function watchdog(){
        clearTimeout(request.timer);
        request.timer=setTimeout(()=>fail('Le modèle ne répond plus. Réessaie ou change de mode.'),300000);
      }
      watchdog();
      worker.onerror=()=>fail('Impossible de lancer l’IA sur cet appareil. Essaie un autre mode.');
      worker.onmessage=({data:event})=>{
        if(task!==request)return;
        if(event.type==='error')return fail(event.detail,event.cpu);
        if(['ready','answer'].includes(event.type)){
          clearTimeout(request.timer);task=null;ready=true;resolve(event.text||'');
        }else{watchdog();onEvent(event)}
      };
      try{worker.postMessage(data)}
      catch{fail('Impossible de démarrer la génération.')}
    });
  }
  const load=(cpu,notify)=>ready?Promise.resolve():local({type:'load',cpu},notify);

  async function connect(person,draft){
    if(!window.isSecureContext||!storageOK)throw Error('La connexion nécessite le site sécurisé et le stockage du navigateur.');
    const verifier=nonce(),state=nonce();
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));
    const query=new URLSearchParams({callback_url:location.origin+location.pathname,
      code_challenge:encode(new Uint8Array(digest)),code_challenge_method:'S256',state,
      key_label:'ARISE · Guilde',expiration:'1-hour',limit:'0.01'});
    sessionStorage.setItem(authStorage,JSON.stringify({state,verifier,person,draft,at:Date.now()}));
    location.assign('https://openrouter.ai/auth?'+query);
  }
  // Aucun secret dans le dépôt, le profil du joueur ou son fichier exporté.
  async function resume(){
    if(!location.search)return null;
    const params=new URLSearchParams(location.search);
    if(!params.has('code')&&!params.has('error'))return null;
    const code=params.get('code');
    history.replaceState(null,'',location.pathname);
    const entry=JSON.parse(sessionStorage.getItem(authStorage)||'null');
    sessionStorage.removeItem(authStorage);
    if(!state.entered||!entry)return null;
    if(!code||entry.state!==params.get('state')||Date.now()-entry.at>600000)throw Error('Connexion annulée ou expirée.');
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),30000);
    try{
      const response=await fetch(base+'auth/keys',{
        method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',redirect:'error',
        signal:controller.signal,body:JSON.stringify({code,code_verifier:entry.verifier,code_challenge_method:'S256'})
      });
      if(!response.ok)throw Error();
      const {key}=await response.json();
      if(!key||typeof key!=='string')throw Error();
      token=key;
      return {id:entry.person,draft:entry.draft};
    }finally{clearTimeout(timer)}
  }
  // Les deux services sans compte ont des fils distincts et ne s'appellent jamais mutuellement.
  const horde='https://oai.aihorde.net/v1/';
  const ovh='https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions';
  const models={
    yuna:'Mistral-Small-3.2-24B-Instruct-2506',
    kael:'qwen3-vl-30b-a3b',
    nyx:'gemma-4-26b-a4b'
  };
  const deadlines=new Map();
  const limitKey=(id,mode)=>mode==='horde'?'horde':models[id];
  function waitTime(id,mode='direct'){
    const until=deadlines.get(limitKey(id,mode))||0;
    return Math.max(0,Math.ceil((until-Date.now())/1000));
  }
  function retryAt(header){
    const value=header?.trim();
    if(value&&/^\d+$/.test(value)){
      const seconds=Number(value);
      if(Number.isSafeInteger(seconds)&&seconds<86400*365)return Date.now()+1000*Math.max(1,seconds);
    }
    const at=Date.parse(value||'');
    return at>Date.now()?at:Date.now()+60000;
  }
  // Limiter la sélection à des modèles de dialogue connus. Leur disponibilité varie au fil de la journée.
  const chatModel=/^(?:koboldcpp|Qwen|google|meta-llama|mistralai)\/(?:gemma-4-(?:12B|E[24]B|26B-A4B|31B)-it|gemma-3-(?:4|12|27)b-it|Qwen3\.8-Flash-Next|Qwen4-35B-A3B|Qwen[ -]?3\.5[- ](?:4|9|27)B|Qwen2\.5-(?:7|14|32|72)B-Instruct|Llama-3\.[123]-(?:3|8|70)B-Instruct|Mistral-Nemo-Instruct-2407|Mistral-Small-3\.2-24B-Instruct-2506)$/i;
  function shortlist(catalog){
    const cards=Array.isArray(catalog?.data)?catalog.data:[];
    const valid=cards.filter(card=>{
      const limits=card?.top_provider;
      return typeof card?.id==='string'&&chatModel.test(card.id)&&
        (limits?.context_length??card.context_length??4096)>=4096&&
        (limits?.max_completion_tokens??192)>=192;
    }).sort((a,b)=>(b.x_horde?.workers||0)-(a.x_horde?.workers||0));
    return [...new Set(valid.map(card=>card.id))].slice(0,5);
  }
  async function anonymous(mode,id,ctx,lines,text,notify){
    if(task)throw Error('Une réponse est déjà en cours.');
    if(!Object.hasOwn(models,id))throw Error('Personnage inconnu.');
    if(waitTime(id,mode))throw Error('Limite de messages atteinte.');
    const community=mode==='horde';
    // Aucun pseudo de profil, message local, ancien chat OpenRouter ou fil d'un autre service.
    const prior=lines.filter(m=>m.via===mode);
    if(lines.at(-1)?.via==='greeting'){
      prior.push({mine:false,via:'greeting',text:Topics.greeting(id,{},dayKey())});
    }
    const messages=Personas.messages(id,{...ctx,name:''},prior,text);
    const remote=new AbortController();
    const request=task={remote,reject:()=>{}};
    request.timer=setTimeout(()=>remote.abort(),community?110000:60000);
    const slow=setTimeout(()=>{
      if(task===request)notify?.({type:'waiting'});
    },9000);
    async function read(url,init={}){
      const response=await fetch(url,{
        signal:remote.signal,credentials:'omit',cache:'no-store',
        redirect:'error',referrerPolicy:'no-referrer',...init
      });
      if(remote.signal.aborted)throw Error('Interrompu.');
      if(response.status===429){
        deadlines.set(limitKey(id,mode),retryAt(response.headers?.get?.('Retry-After')));
        throw Error('Limite de messages atteinte.');
      }
      if(!response.ok)throw Error('Le service est occupé. Réessaie bientôt ou change de mode.');
      return response.json();
    }
    try{
      const payload={messages,max_tokens:192,temperature:0.6,stream:false};
      const headers={'Content-Type':'application/json'};
      if(community){
        const catalog=await read(horde+'models');
        if(remote.signal.aborted||request!==task)throw Error('Interrompu.');
        payload.models=shortlist(catalog);
        if(!payload.models.length)throw Error('Aucun modèle disponible sur AI Horde. Essaie OVHcloud.');
        payload.horde={include_reasoning:false,trusted_workers:true,availability_mode:'fail_fast'};
        headers['X-Title']='ARISE';
      }else{
        payload.model=models[id];
        if(id==='nyx'){
          payload.chat_template_kwargs={enable_thinking:false};
          payload.max_tokens=640;
        }
      }
      const json=await read(community?horde+'chat/completions':ovh,{
        method:'POST',headers,body:JSON.stringify(payload)
      });
      const answer=json.choices?.[0]?.message?.content;
      // Refuser une réplique manifestement hostile ou publicitaire avant de l'afficher et de la mémoriser.
      if(typeof answer==='string'&&/(?:\b(?:putain|connard(?:e|s)?|connasse|ta gueule|encul[eé]s?|salope|abruti[e]?|imb[eé]cile|ferme[- ]la|fuck(?:ing)?|bitch|asshole)\b|https?:\/\/|discord\.gg\/)/i.test(answer))
        throw Error('Réponse écartée. Ton message est prêt à être renvoyé.');
      return answer;
    }catch(error){
      if(remote.signal.aborted)throw Error('Délai dépassé. Tu peux renvoyer ton message ou changer de mode.');
      if(error instanceof TypeError||error instanceof SyntaxError)
        throw Error('Réponse inaccessible. Vérifie ta connexion et réessaie.');
      throw error;
    }finally{
      clearTimeout(slow);
      clearTimeout(request.timer);
      if(task===request)task=null;
    }
  }

  async function cloud(messages){
    if(task||!token)throw Error('Reconnecte-toi à OpenRouter pour discuter en ligne.');
    const remote=new AbortController();
    const request=task={remote,reject:()=>{}};
    request.timer=setTimeout(()=>remote.abort(),75000);
    try{
      let response;
      try{
        response=await fetch(base+'chat/completions',{
          method:'POST',signal:remote.signal,cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
          headers:{'Content-Type':'application/json','Authorization':'Bearer '+token,'X-Title':'ARISE'},
          body:JSON.stringify({model:'openrouter/free',messages,max_tokens:650,
            temperature:0.78,reasoning:{enabled:false},stream:false})
        });
      }catch{throw Error('Connexion interrompue. Réessaie ou passe en local.')}
      if(response.status===401){token='';throw Error('Session expirée. Reconnecte-toi à OpenRouter.')}
      if([402,429].includes(response.status))throw Error('Limite du service gratuit atteinte. Réessaie plus tard ou utilise l’IA locale.');
      if(!response.ok)throw Error('Le service est indisponible. Réessaie ou passe en local.');
      const json=await response.json().catch(()=>({}));
      return json.choices?.[0]?.message?.content;
    }finally{
      clearTimeout(request.timer);if(task===request)task=null;
    }
  }
  async function ask(mode,id,ctx,lines,text,notify){
    let raw;
    if(mode==='direct'||mode==='horde'){
      raw=await anonymous(mode,id,ctx,lines,text,notify);
    }else if(mode==='online'){
      // Ne jamais inclure les messages d’une conversation locale ou d’une aventure dans une requête distante.
      const prior=lines.filter(m=>m.via==='online');
      raw=await cloud(Personas.messages(id,ctx,prior,text));
    }else{
      if(!ready)throw Error('Active l’IA sur cet appareil avant de discuter.');
      const messages=Personas.compact(id,ctx,lines,text);
      raw=await local({type:'generate',messages},notify);
    }
    const reply=Personas.clean(id,raw);
    if(!visible(reply))throw Error('Pas de réponse lisible. Tu peux réessayer.');
    return reply;
  }
  function disconnect(){token=''}
  return {ask,load,stop,waitTime,connect,resume,disconnect,dispose,get ready(){return ready},get online(){return !!token}};
})();
