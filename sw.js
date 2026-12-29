const prefix='madec-infinitum-'+self.registration.scope+'-',name=prefix+'249551b093d53ce5'
const files=["index.html","reforge.html","industrie.webmanifest","camera.js","audio.js","finish.js","AUDIO.md","sounds/assemblage.mp3","sounds/atelier.mp3","sounds/bouton.mp3","sounds/brumes.mp3","sounds/cliquet.mp3","sounds/cloche.mp3","sounds/clocher.mp3","sounds/cran.mp3","sounds/dynamo.mp3","sounds/eau.mp3","sounds/foreuse.mp3","sounds/foyer.mp3","sounds/frappe.mp3","sounds/loquet.mp3","sounds/marteau.mp3","sounds/nuit.mp3","sounds/pompe.mp3","sounds/presse.mp3","sounds/pression.mp3","sounds/prise.mp3","sounds/relais.mp3","sounds/rouages.mp3","sounds/roue.mp3","sounds/soupape.mp3","sounds/treuil.mp3","sounds/vapeur.mp3","sounds/verrou.mp3","sounds/ville.mp3","icon192.png","icon512.png","maskable.png","vendor/three.js","vendor/THREE-LICENSE.txt","models/cite.png","models/airship-low.glb","models/pinions.glb","models/engine-mobile.glb","models/engine-economy.glb","models/industrie-mobile.glb","models/industrie-economy.glb","models/modules-mobile.glb","models/modules-economy.glb","models/pinions-economy.glb","models/reveil-mobile.glb","models/reveil-economy.glb","models/shops-mobile.glb","models/shops-economy.glb","models/table-mobile.glb","models/table-economy.glb","industrie/areas.js","industrie/atelier-save.js","industrie/atelier-scene.js","industrie/atelier.js","industrie/city.js","industrie/control.js","industrie/diagnostic.js","industrie/districts.js","industrie/economy.js","industrie/electric.js","industrie/guide.js","industrie/inputs.js","industrie/libre.css","industrie/libre.js","industrie/mechanical.js","industrie/parts.js","industrie/plans.js","industrie/rack.js","industrie/routes.js","industrie/updates.js","libre.html","forge.html","classique.html","industrie.html"]
// Multi-edition installs served the V2 home screen for nearly every navigation.
// Match their actual cached files, never unrelated applications on this origin.
async function hasOldMenu(){
 for(const id of await caches.keys()){
  if(!id.startsWith(prefix)||id===name)continue
  const cache=await caches.open(id)
  if(await cache.match('veille.js')||await cache.match('game.js'))return true
 }
 return false
}
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(name)
 await cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))
 // The old menu cannot reliably activate a waiting update. Migrate only
 // after every new asset is available, even if an old tab stays open.
 if(await hasOldMenu())await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 const migrate=await hasOldMenu()
 await clients.claim()
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==name)await caches.delete(id)
 if(migrate){
  const home=self.registration.scope
  for(const tab of await clients.matchAll({type:'window'})){
   if(!tab.url.startsWith(home)||tab.url.startsWith(home+'reforge.html'))continue
   // Navigation fetches may wait for activation. Do not await them here.
   tab.navigate(home).catch(()=>{})
  }
 }
})())
self.onmessage=e=>{if(e.data==='activate')e.waitUntil(self.skipWaiting())}
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(name).then(async cache=>{
  const path=new URL(e.request.url)
  const target=path.pathname.endsWith('/')?'index.html':e.request
  const response=await cache.match(target,{ignoreSearch:true})
  if(!response)return fetch(e.request)
  // Mobile media players seek with byte ranges, including during offline play.
  const range=e.request.headers.get('Range')
  if(!range||!path.pathname.endsWith('.mp3'))return response
  const match=/^bytes=(\d*)-(\d*)$/.exec(range)
  if(!match)return response
  const blob=await response.blob()
  const start=match[1]?Number(match[1]):Math.max(0,blob.size-Number(match[2]))
  const end=match[1]&&match[2]?Math.min(blob.size-1,Number(match[2])):blob.size-1
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}})
  return new Response(blob.slice(start,end+1),{status:206,headers:{
   'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(end-start+1),
   'Content-Range':'bytes '+start+'-'+end+'/'+blob.size
  }})
 }))
}
