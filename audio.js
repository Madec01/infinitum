// Field recordings only. Stream the piano separately to avoid decoding twelve
// minutes of stereo into phone memory alongside the workshop and 3D assets.
const records=[
 ['nuit','Nocturne en si majeur · op. 62 nº 1'],
 ['brumes','Nocturne en sol majeur · op. 37 nº 2']
]
const labels={music:'Piano',room:'Ambiances',machines:'Machines',ui:'Commandes'}
const levels={music:48,room:46,machines:52,ui:44}
let index=0,muted=false,ctx,player,master,inCity=false,voices=0
const buses={},loops=new Map(),assets=new Map(),recent=new Map()
const key='industrie-audio'
try{
 const saved=JSON.parse(localStorage.getItem(key))
 for(const k in levels)if(saved?.[k]>=0&&saved[k]<=100)levels[k]=Number(saved[k])
 index=saved?.index===1?1:0
}catch{}
function remember(){
 try{localStorage.setItem(key,JSON.stringify({...levels,index}))}catch{}
}
const path=n=>'./sounds/'+n+'.mp3'
function fade(param,value,time=.07){
 param.setTargetAtTime(value,ctx.currentTime,time)
}
function playback(){
 if(!ctx)return
 fade(master.gain,muted?0:.86,.015)
 for(const k in levels)fade(buses[k].gain,levels[k]/100,.03)
 if(muted||!levels.music||document.hidden)player.pause()
 else if(player.paused)player.play().catch(()=>{})
}
export function silence(value){
 muted=value
 playback()
}
export function nextRecord(){
 index=(index+1)%records.length
 remember()
 if(player){
  player.src=path(records[index][0])
  playback()
 }
 const title=document.querySelector('#track')
 if(title)title.textContent=records[index][1]
}
export function sliders(){
 return '<p>Chopin au piano · Olga Gurevich</p><strong id="track">'+records[index][1]+'</strong>'+
 '<button data-act="nextRecord">Morceau suivant ›</button>'+
 Object.entries(labels).map(([k,label])=>'<label class="volume">'+label+'<input type="range" min="0" max="100" data-volume="'+k+'" value="'+levels[k]+'"><output>'+levels[k]+' %</output></label>').join('')+
 '<p>Les deux nocturnes se relaient automatiquement. Mets le piano à zéro pour écouter uniquement les sons de l’atelier.</p>'
}
document.addEventListener('input',e=>{
 const k=e.target.dataset.volume
 if(!Object.hasOwn(levels,k))return
 levels[k]=e.target.valueAsNumber
 e.target.nextElementSibling.textContent=levels[k]+' %'
 remember();playback()
})
export function unlock(){
 const Context=window.AudioContext||window.webkitAudioContext
 if(!Context||document.hidden)return
 if(!ctx){
  ctx=new Context()
  master=ctx.createGain()
  const safety=ctx.createDynamicsCompressor()
  Object.assign(safety.threshold,{value:-8})
  safety.ratio.value=8;safety.knee.value=6
  master.connect(safety).connect(ctx.destination)
  for(const k in levels){
   buses[k]=ctx.createGain()
   buses[k].gain.value=levels[k]/100
   buses[k].connect(master)
  }
  player=new Audio(path(records[index][0]))
  player.preload='none'
  ctx.createMediaElementSource(player).connect(buses.music)
  player.addEventListener('ended',nextRecord)
  playback()
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 if(player.paused&&!muted&&levels.music)playback()
}
document.addEventListener('visibilitychange',()=>{
 if(!ctx)return
 if(document.hidden){player.pause();ctx.suspend().catch(()=>{})}
 else{ctx.resume().catch(()=>{});playback()}
})
function sample(name){
 if(!assets.has(name)){
  const loading=fetch(path(name)).then(r=>{
   if(!r.ok)throw Error(name)
   return r.arrayBuffer()
  }).then(data=>ctx.decodeAudioData(data)).catch(()=>{
   assets.delete(name)
   return null
  })
  assets.set(name,loading)
 }
 return assets.get(name)
}
const effects={
 click:['ui',.22,.075,'bouton','cran','prise'],
 place:['ui',.43,.09,'verrou','loquet'],link:['ui',.43,.09,'relais'],
 remove:['ui',.39,.1,'cliquet'],rotate:['ui',.36,.1,'roue'],
 fail:['ui',.24,.3,'loquet'],buy:['ui',.26,.9,'cloche'],
 restored:['room',.23,6,'clocher'],start:['machines',.26,.45,'soupape'],
 stop:['machines',.22,.4,'pression'],press:['machines',.35,.48,'presse','frappe','marteau'],
 assembly:['machines',.34,.58,'assemblage','loquet']
}
export async function sound(type){
 if(!ctx||muted||document.hidden||!effects[type])return
 const [bus,gain,gap,...names]=effects[type],now=ctx.currentTime
 const last=recent.get(type)
 if(!levels[bus]||now-last?.time<gap||voices>=6)return
 const i=last?(last.i+1)%names.length:0
 recent.set(type,{time:now,i})
 const buffer=await sample(names[i])
 if(!buffer||muted||document.hidden||voices>=6||ctx.currentTime-now>.55)return
 const source=ctx.createBufferSource(),volume=ctx.createGain()
 source.buffer=buffer;volume.gain.value=gain
 source.connect(volume).connect(buses[bus])
 voices++
 source.onended=()=>{voices--;volume.disconnect()}
 source.start()
}
function bed(name,bus,level,rate=1){
 const active=loops.get(name)
 if(active){
  if(active.level!==level){
   active.level=level
   fade(active.gain.gain,level,.19)
  }
  if(active.rate!==rate){
   active.rate=rate
   fade(active.source.playbackRate,rate,.24)
  }
  if(!level){
   if(ctx.currentTime-active.last>1.3){
    active.source.stop();active.gain.disconnect();loops.delete(name)
   }
  }else active.last=ctx.currentTime
  return
 }
 if(!level||muted||!levels[bus])return
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 const entry={source,gain,level,rate,last:ctx.currentTime}
 loops.set(name,entry)
 gain.gain.value=0
 sample(name).then(buffer=>{
  if(loops.get(name)!==entry)return
  if(!buffer){loops.delete(name);return}
  source.buffer=buffer;source.loop=true
  source.playbackRate.value=entry.rate
  source.connect(gain).connect(buses[bus])
  source.start()
  fade(gain.gain,entry.level,.44)
 })
}
// One layer per family, even when the player duplicates 40 machines.
// Local shafts control speed. Only a completed press/assembly cycle makes a hit.
let next=0
const strokes=new WeakMap()
export function ambience(nodes,city,canals){
 if(!ctx||document.hidden||ctx.currentTime<next)return
 next=ctx.currentTime+.09
 if(city&&!inCity)sound('restored')
 inCity=city
 const speeds={}
 for(const n of Object.values(nodes)){
  if(n.type==='press'||n.type==='assembly'){
   if(!city&&n.rate&&n.stroke<strokes.get(n))sound(n.type)
   strokes.set(n,n.stroke)
  }
  if(!n.on)continue
  const rpm=Math.abs(n.rpm)
  const k=/^g\d+$/.test(n.type)||['compound','reducer','gearbox','reverse','wheel','clutch','governor'].includes(n.type)?'gear':
   n.type==='turbine'?'engine':n.type
  const speed=n.type==='winch'?(n.watts?30:0):['drill','furnace'].includes(k)&&!n.rate?0:rpm
  speeds[k]=Math.max(speeds[k]||0,speed)
 }
 bed('atelier','room',city?0:.22)
 bed('ville','room',city?.36:.07)
 bed('eau','room',city&&canals?.24:0)
 const machine=(name,k,volume)=>{
  const rpm=speeds[k]||0
  const rate=Math.round(Math.max(.8,Math.min(1.22,.73+rpm*.009))*40)/40
  bed(name,'machines',!city&&rpm>.5?volume:0,rate)
 }
 machine('vapeur','engine',.43)
 machine('rouages','gear',.25)
 machine('foreuse','drill',.32)
 machine('foyer','furnace',.23)
 machine('pompe','pump',.22)
 machine('dynamo','dynamo',.13)
 machine('treuil','winch',.32)
}
