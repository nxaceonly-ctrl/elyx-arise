'use strict';
// Modèle unique pour les trois personnages. Le Worker reçoit un fil à la fois.
const base='https://cdn.jsdelivr.net/npm/@wllama/wllama@3.6.1/';
const url='https://huggingface.co/LiquidAI/LFM2.5-1.2B-Instruct-GGUF/resolve/main/LFM2.5-1.2B-Instruct-Q4_K_M.gguf';
let engine,last=-1,phase='',gpu=false;
function progress(n,detail){
  if(n<=last)return;
  last=n;postMessage({type:'progress',progress:n,detail});
}
async function weights(){
  let cache;
  try{
    cache=await caches.open('arise-lfm-1');
    const hit=await cache.match(url);
    if(hit){
      const blob=await hit.blob();
      if(blob.size>720e6)return blob;
      await cache.delete(url);
    }
  }catch{cache=null}
  const response=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('Modèle indisponible');
  const reader=response.body.getReader(),size=Number(response.headers.get('content-length'))||731e6;
  const chunks=[];
  let bytes=0;
  while(true){
    const {done,value}=await reader.read();
    if(done)break;
    bytes+=value.length;
    chunks.push(value);
    progress(Math.min(96,2+Math.floor(94*bytes/size)),'Téléchargement…');
  }
  if(bytes<720e6)throw Error('Téléchargement incomplet');
  const blob=new Blob(chunks);
  chunks.length=0;
  // La génération reste possible si le cache du navigateur n’a plus de place.
  if(cache)cache.put(url,new Response(blob)).catch(()=>{});
  return blob;
}
async function load(cpu){
  phase='loading';progress(0,'Préparation du moteur…');
  const {Wllama}=await import(base+'esm/index.js');
  engine=new Wllama({default:base+'src/wasm/wllama.wasm'});
  progress(1,'Ouverture du modèle…');
  const blob=await weights();
  progress(97,'Préparation de la guilde…');
  phase='init';
  if(!cpu&&navigator.gpu){
    try{
      const adapter=await navigator.gpu.requestAdapter();
      gpu=!!adapter&&!adapter.info?.isFallbackAdapter&&adapter.features.has('shader-f16');
    }catch{gpu=false}
  }
  await engine.loadModel([blob],{n_ctx:4096,n_threads:1,...(gpu?{}:{n_gpu_layers:0})});
  postMessage({type:'ready',device:gpu?'webgpu':'wasm'});
}
async function generate(messages){
  phase='generation';
  let text='';
  for await(const chunk of await engine.createChatCompletion({
    messages,stream:true,cache_prompt:true,max_tokens:125,temperature:0.45,top_p:0.9,top_k:40
  })){
    text+=chunk.choices?.[0]?.delta?.content??'';
    if(text.trim()&&!text.includes('<'))postMessage({type:'partial',text});
  }
  postMessage({type:'answer',text});
}
self.onmessage=async({data})=>{
  try{
    if(data.type==='load')await load(data.cpu);
    if(data.type==='generate')await generate(data.messages);
  }catch{
    const detail=phase==='loading'?'Chargement interrompu. Vérifie ta connexion puis réessaie.':
      gpu?'La carte graphique ne répond pas. Essaie le processeur.':
      'Ce modèle n’a pas pu fonctionner ici. Essaie un navigateur récent ou l’IA en ligne.';
    postMessage({type:'error',detail,cpu:gpu});
  }
};
