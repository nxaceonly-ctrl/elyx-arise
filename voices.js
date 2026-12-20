'use strict';
// L’IA locale tourne dans un Worker. Seul un choix explicite active le service distant.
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
    if(mode==='online'){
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
  return {ask,load,stop,connect,resume,disconnect,dispose,get ready(){return ready},get online(){return !!token}};
})();
