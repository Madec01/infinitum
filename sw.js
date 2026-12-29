const prefix='madec-infinitum-'+self.registration.scope+'-',name=prefix+'c90aefafdd91'
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(["index.html","classique.html","hud.css","world.js","finish.js","workshop.js","vendor/three.js","vendor/THREE-LICENSE.txt","models/engine.glb","models/foundry.glb","models/deck.glb","models/gear.glb","models/shops.glb","models/airship.glb","factory.js","play.js","archive.js","stock-icons.js","models/mill.jpg","style.css","app.webmanifest","icon192.png","icon512.png","maskable.png","game.js","sim.js","content.js","save.js","ui.js","wheel.js","bench.js","conveyor.js","audio.js","atelier.mp3","models/engine-low.glb","models/foundry-low.glb","models/deck-low.glb","models/gear-low.glb","models/shops-low.glb","models/airship-low.glb","models/pinions.glb","pinions.js"])))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==name)await caches.delete(id)
 await clients.claim()
})())
self.onmessage=e=>{if(e.data==='activate')self.skipWaiting()}
self.onfetch=e=>{
 if(!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(name).then(async c=>{
  const data=await c.match(e.request.mode==='navigate'&&!new URL(e.request.url).pathname.endsWith('classique.html')?'index.html':e.request,{ignoreSearch:true})
  return data||fetch(e.request)
 }))
}
