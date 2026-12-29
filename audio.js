// One audio graph for the whole game, independent of animation and simulation.
let ctx, fx, score, shade, air, voices = 0, music = .42, effects = .65, scale = 0
const recent = new Map()
const clip = x => Math.max(0, Math.min(1, x))

function update() {
  const t = ctx.currentTime
  fx.gain.setTargetAtTime(effects, t, .025)
  score.gain.setTargetAtTime(music, t, .08)
  shade.frequency.setTargetAtTime([3400, 9800, 900][scale], t, .25)
}

export function mix(m, e, level) {
  m = clip(m)
  e = clip(e)
  if (music === m && effects === e && level === scale) return
  music = m
  effects = e
  scale = level
  if (ctx) update()
}

export function unlock(track='atelier.mp3') {
  if(typeof track!=='string')track='atelier.mp3'
  const Context = window.AudioContext || window.webkitAudioContext
  if (!Context || document.hidden) return
  if (!ctx) {
    ctx = new Context()
    const master = ctx.createDynamicsCompressor()
    master.threshold.value = -9
    master.knee.value = 6
    master.ratio.value = 8
    master.connect(ctx.destination)
    fx = ctx.createGain()
    score = ctx.createGain()
    fx.gain.value = effects
    score.gain.value = 0
    shade = ctx.createBiquadFilter()
    shade.Q.value = .4
    shade.connect(score)
    score.connect(master)
    fx.connect(master)
    update()
    air = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const wave = air.getChannelData(0)
    for (let i = 0; i < wave.length; i++) wave[i] = Math.random() * 2 - 1
    fetch(new URL(track, import.meta.url))
      .then(resp => resp.arrayBuffer())
      .then(bytes => ctx.decodeAudioData(bytes))
      .then(buffer => {
        const loop = ctx.createBufferSource()
        loop.buffer = buffer
        loop.loop = true
        loop.connect(shade)
        loop.start()
      }).catch(() => console.warn('Musique indisponible'))
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) ctx.suspend().catch(() => {})
      else ctx.resume().catch(() => {})
    })
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {})
}

// A short resonant metal impact or a filtered burst of air.
function strike(start, end, volume, duration, delay = 0, noise = false) {
  if (voices >= 14) return
  const t = ctx.currentTime + delay
  const gain = ctx.createGain()
  const src = noise ? ctx.createBufferSource() : ctx.createOscillator()
  let filter = src
  if (noise) {
    src.buffer = air
    filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    src.connect(filter)
  }
  filter.frequency.setValueAtTime(start, t)
  filter.frequency.exponentialRampToValueAtTime(end, t + duration * .7)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(volume, t + duration * .06)
  gain.gain.exponentialRampToValueAtTime(.00005, t + duration)
  filter.connect(gain)
  gain.connect(fx)
  voices++
  src.onended = () => {
    src.disconnect()
    gain.disconnect()
    voices--
  }
  src.start(t)
  src.stop(t + duration)
}

export function sound(name) {
  if (!ctx || document.hidden || !effects) return
  const now = ctx.currentTime
  const elapsed = now - (recent.get(name) ?? -1)
  if (elapsed < (name === 'step' ? .21 : .072)) return
  recent.set(name, now)
  if (name === 'click') {
    strike(860, 400, .09, .04)
    strike(3500, 1600, .14, .032, .01, true)
  } else if (name === 'buy') {
    strike(784, 784, .115, .45)
    strike(1175, 1175, .075, .72, .096)
    strike(2356, 2350, .024, .42, .096)
  } else if (name === 'zoom') {
    strike(392, 60, .18, .95)
    strike(3600, 250, .17, .85, 0, true)
  } else if (name === 'fail') {
    strike(220, 118, .14, .21)
    strike(170, 95, .15, .24, .12)
  } else if (name === 'step' || name === 'forge') {
    if (scale === 2) {
      strike(126, 62, .2, .54)
      strike(620, 250, .11, .38, 0, true)
    } else if (elapsed < .28) {
      strike(830, 480, .12, .48, 0, true)
    } else if (name === 'step') {
      strike(610, 190, .074, .1)
      strike(2800, 1500, .09, .085, .042, true)
      strike(420, 230, .04, .065, .053)
    } else {
      strike(236, 96, .24, .17)
      strike(1318, 1316, .08, .3)
      strike(3120, 3100, .031, .21)
      strike(3300, 740, .21, .53, .028, true)
    }
  }
}
export function hiss(){
 if(ctx&&effects)strike(2400,190,.085,1.3,0,true)
}
