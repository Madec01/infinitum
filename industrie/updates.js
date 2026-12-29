// Download in the background. Only an explicit tap may reload an open game.
export function updates(persist){
 const sw=navigator.serviceWorker
 const version=document.documentElement.dataset.version
 const banner=document.querySelector('#upgrade')
 let registration,checking=false,applying=false,message='Vérification automatique au démarrage'
 const watched=new WeakSet()
 function render(){
  const status=document.querySelector('#updateStatus')
  if(status)status.textContent='Version '+version+' · '+message
  banner.hidden=!registration?.waiting||applying
  for(const button of document.querySelectorAll('[data-act=update]'))button.disabled=checking||applying
 }
 function show(text){
  message=text
  render()
 }
 function apply(){
  if(!registration.waiting||applying)return
  if(!persist())return show('Sauvegarde impossible. Installation suspendue.')
  applying=true
  show('Installation en cours…')
  registration.waiting.postMessage('activate')
  setTimeout(()=>{
   if(applying){applying=false;show('Installation interrompue. Réessaie.')}
  },15000)
 }
 function watch(worker){
  if(!worker||watched.has(worker))return
  watched.add(worker)
  worker.addEventListener('statechange',()=>{
   if(worker.state==='installed'){
    show(registration.active?'Mise à jour prête':'Jeu à jour')
   }else if(worker.state==='redundant'&&worker!==sw.controller&&!registration.waiting&&!applying){
    show('Téléchargement interrompu. Réessaie en ligne.')
   }
  })
 }
 async function check(manual=false){
  if(checking||applying)return
  if(!sw)return show('Mises à jour indisponibles dans ce navigateur')
  if(registration?.waiting){
   show('Mise à jour prête')
   if(manual)apply()
   return
  }
  checking=true
  show('Vérification en cours…')
  try{
   if(!registration){
    registration=await sw.register('./sw.js',{updateViaCache:'none'})
    registration.addEventListener('updatefound',()=>watch(registration.installing))
   }
   if(!navigator.onLine&&!registration.waiting){show('Hors connexion · jeu local conservé');return}
   if(!registration.waiting&&!registration.installing)await registration.update()
   const worker=registration.installing
   if(worker){
    watch(worker)
    show('Téléchargement en cours…')
    await new Promise((resolve,reject)=>{
     const timeout=setTimeout(()=>reject(Error('timeout')),90000)
     worker.addEventListener('statechange',()=>{clearTimeout(timeout);resolve()},{once:true})
    })
    if(worker.state==='redundant')throw Error('install')
   }
   if(registration.waiting){
    show('Mise à jour prête')
    if(manual)apply()
   }else show('Jeu à jour')
  }catch{
   show(navigator.onLine?'Vérification impossible. Réessaie plus tard.':'Hors connexion · jeu local conservé')
  }finally{checking=false;render()}
 }
 let controller=sw?.controller
 sw?.addEventListener('controllerchange',()=>{
  const old=controller
  controller=sw.controller
  if(applying){location.reload();return}
  if(old)show('Mise à jour installée dans un autre onglet. Rouvre le jeu.')
  else show('Jeu à jour')
 })
 const auto=()=>{if(!document.hidden)check()}
 document.addEventListener('visibilitychange',auto)
 addEventListener('online',auto)
 setInterval(auto,30*60*1000)
 auto()
 return {render,manual:()=>check(true)}
}
