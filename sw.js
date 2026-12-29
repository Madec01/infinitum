const prefix='madec-infinitum-'+self.registration.scope+'-',name=prefix+'65bd138c9b4bd584'
const files=["index.html","industrie.webmanifest","camera.js","audio.js","finish.js","veille.mp3","icon192.png","icon512.png","maskable.png","vendor/three.js","vendor/THREE-LICENSE.txt","models/cite.png","models/airship-low.glb","models/pinions.glb","models/engine-mobile.glb","models/engine-economy.glb","models/industrie-mobile.glb","models/industrie-economy.glb","models/modules-mobile.glb","models/modules-economy.glb","models/pinions-economy.glb","models/reveil-mobile.glb","models/reveil-economy.glb","models/shops-mobile.glb","models/shops-economy.glb","models/table-mobile.glb","models/table-economy.glb","industrie/areas.js","industrie/atelier-save.js","industrie/atelier-scene.js","industrie/atelier.js","industrie/city.js","industrie/control.js","industrie/diagnostic.js","industrie/districts.js","industrie/economy.js","industrie/electric.js","industrie/inputs.js","industrie/libre.css","industrie/libre.js","industrie/mechanical.js","industrie/parts.js","industrie/plans.js","industrie/rack.js","industrie/routes.js","industrie/updates.js","libre.html","forge.html","classique.html","industrie.html"]
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(name)
 await cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))
})())
self.onactivate=e=>e.waitUntil((async()=>{
 await clients.claim()
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==name)await caches.delete(id)
})())
self.onmessage=e=>{if(e.data==='activate')e.waitUntil(self.skipWaiting())}
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(name).then(async cache=>{
  const path=new URL(e.request.url)
  const target=path.pathname.endsWith('/')?'index.html':e.request
  return await cache.match(target,{ignoreSearch:true})||fetch(e.request)
 }))
}
