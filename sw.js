const prefix='madec-infinitum-'+self.registration.scope+'-',name=prefix+'93f7009dd1d9'
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(["index.html","style.css","app.webmanifest","icon192.png","icon512.png","maskable.png","game.js","sim.js","content.js","save.js","ui.js","wheel.js","bench.js","conveyor.js","audio.js","atelier.mp3"])))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==name)await caches.delete(id)
 await clients.claim()
})())
self.onmessage=e=>{if(e.data==='activate')self.skipWaiting()}
self.onfetch=e=>{
 if(!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(name).then(async c=>{
  const data=await c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true})
  return data||fetch(e.request)
 }))
}
