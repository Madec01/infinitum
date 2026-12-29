const prefix='madec-infinitum-'+self.registration.scope+'-',name=prefix+'74b53e793c2a'
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(["index.html","classique.html","hud.css","world.js","finish.js","workshop.js","vendor/three.js","vendor/THREE-LICENSE.txt","models/engine.glb","models/foundry.glb","models/deck.glb","models/gear.glb","models/shops.glb","models/airship.glb","factory.js","play.js","archive.js","stock-icons.js","models/mill.jpg","style.css","app.webmanifest","icon192.png","icon512.png","maskable.png","game.js","sim.js","content.js","save.js","ui.js","wheel.js","bench.js","conveyor.js","audio.js","atelier.mp3","models/engine-low.glb","models/foundry-low.glb","models/deck-low.glb","models/gear-low.glb","models/shops-low.glb","models/airship-low.glb","models/pinions.glb","pinions.js","camera.js","board.js","forge.html","story.js","veille.js","veille.css","veille.mp3","models/cite.png","models/reveil.glb","libre.html","libre.webmanifest","libre.js","libre.css","parts.js","mechanical.js","electric.js","atelier.js","atelier-save.js","atelier-scene.js","inputs.js","models/engine-mobile.glb","models/reveil-mobile.glb","models/table-mobile.glb","models/shops-mobile.glb","models/modules-mobile.glb","models/engine-economy.glb","models/industrie-economy.glb","models/modules-economy.glb","models/pinions-economy.glb","models/reveil-economy.glb","models/shops-economy.glb","models/table-economy.glb","models/industrie-mobile.glb","industrie.html","industrie.webmanifest","industrie/areas.js","industrie/atelier-save.js","industrie/atelier-scene.js","industrie/atelier.js","industrie/city.js","industrie/control.js","industrie/diagnostic.js","industrie/districts.js","industrie/economy.js","industrie/electric.js","industrie/inputs.js","industrie/libre.css","industrie/libre.js","industrie/mechanical.js","industrie/parts.js","industrie/plans.js","industrie/rack.js","industrie/routes.js"])))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==name)await caches.delete(id)
 await clients.claim()
})())
self.onmessage=e=>{if(e.data==='activate')self.skipWaiting()}
self.onfetch=e=>{
 if(!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(name).then(async c=>{
  const data=await c.match(e.request.mode==='navigate'&&!/(classique|forge|libre|industrie)\.html$/.test(new URL(e.request.url).pathname)?'index.html':e.request,{ignoreSearch:true})
  return data||fetch(e.request)
 }))
}
