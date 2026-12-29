// One tick is exactly 1/3 s. All sector steps, including the 4/3 s step,
// land on integer ticks. The initial alignment is excluded.
export const trials = {
  A: { label: 'Direct', step: 3, cap: 0, info: 'Sans bac, la presse doit arriver en même temps que le fer et le four. Les trois se retrouvent tous les 24 s.' },
  B: { label: 'Ralenti', step: 4, cap: 0, info: 'Réglage gratuit. Avec un cran en 4/3 s, la presse fait un tour en 8 s. Elle capture chaque lingot et triple la production.' },
  C: { label: 'Avec bac', step: 3, cap: 2, info: 'Le bac coûte 6 lingots. Il conserve les lingots entre deux passages de la presse. À passage simultané, le four livre en premier.' }
}
export function start() {
  return { tick: 0, bin: 0, passages: [[],[],[],[]] }
}
export function advance(state, trial, until) {
  const end = Math.min(144, Math.floor(until*3))
  const periods = [8*3, 4*3, 6*trial.step]
  while (state.tick < end) {
    const next = Math.min(...periods.map(p => (Math.floor(state.tick/p)+1)*p))
    state.tick = Math.min(end,next)
    if (next>end) break
    const hits = periods.map(p => next%p===0)
    hits.forEach((hit,i) => { if(hit) state.passages[i].push(next/3) })
    const ingot = hits[0] && hits[1]
    if (trial.cap && ingot && state.bin<trial.cap) state.bin++
    if (hits[2] && (trial.cap ? state.bin : ingot)) {
      if (trial.cap) state.bin--
      state.passages[3].push(next/3)
    }
  }
  return state
}
const runs = Object.fromEntries(Object.entries(trials).map(([id,t]) => [id,advance(start(),t,48)]))

function chart(key) {
  const {passages} = runs[key]
  const x = t => 68+t*5
  const labels = ['Fer · 8 s','Four · 4 s','Presse · '+trials[key].step*2+' s','Plaques']
  return `<svg viewBox="0 0 320 142" role="img" aria-label="Passages au nord et sorties, de 0 à 48 secondes" style="width:100%;height:auto;display:block">
    ${[0,8,16,24,32,40,48].map(t=>`
      <path d="M${x(t)} 19v116" stroke="#304050"/>
      <text x="${x(t)}" y="12" text-anchor="middle" fill="#aabece" font-size="11">${t}</text>`).join('')}
    ${passages.map((times,i)=>`<g transform="translate(0 ${34+i*29})" fill="${i===3?'#60e7cf':'#ffbf64'}">
      <text y="4" font-size="11">${labels[i]}</text>
      <path d="M68 0h240" stroke="#344456"/>
      ${times.map(t=>i===3?`<rect x="${x(t)-5}" y="-5" width="10" height="10" rx="1"/>`:`<circle cx="${x(t)}" r="4"/>`).join('')}
    </g>`).join('')}
    <rect data-shade x="68" y="19" width="247" height="116" fill="#101925" opacity=".58"/>
    <path data-head d="M0 19v116" stroke="#fff" stroke-width="1.5"/>
  </svg>`
}

export function bench(element) {
  element.innerHTML=`
    <style>
    .ib{font:14px/1.45 system-ui,sans-serif;color:#d9e3ed;text-align:left;letter-spacing:normal}
    .ib .ibrow{display:flex;gap:6px;align-items:center;margin:10px 0}
    .ib button{flex:1;padding:6px 0;min-height:44px;background:#1f3041;color:#e3edf6;border:1px solid #3c5165;border-radius:10px;font:600 13px system-ui;display:block;cursor:pointer}
    .ib button[aria-pressed=true],.ib button[data-play]{background:#ffbf64;color:#151c27;border-color:transparent}
    .ib .ibbox{background:#101925;border:1px solid #334455;border-radius:14px;padding:10px}
    .ib output{display:flex;justify-content:space-between;font:600 13px/1.4 system-ui;font-variant-numeric:tabular-nums;margin:0 0 12px;color:#60e7cf}
    .ib input[type=range]{appearance:auto;display:block;width:100%;margin:0;height:44px;accent-color:#ffbf64;touch-action:pan-y}
    .ib small{font:12px system-ui;color:#b1c2d0}
    .ib [data-summary]{color:#60e7cf;margin:8px 0}
    </style>
    <div class="ib"><small>Simulation isolée · Énergie illimitée · 48 s</small>
    <div class="ibrow">${Object.entries(trials).map(([id,t])=>`<button data-trial="${id}">${id} · ${t.label}</button>`).join('')}</div>
    <div class="ibbox">
      <output aria-live="off"></output>
      <div data-chart></div>
      <input type="range" min="0" max="48" step="0.1" value="0" aria-label="Temps écoulé en secondes">
      <div class="ibrow" style="margin:0"><button data-play>Lire ×4</button><button data-reset>Début</button><button data-end>Bilan</button></div>
    </div>
    <div data-summary></div><div data-info></div>
    <div style="margin-top:12px"><small>En 48 s · ${Object.entries(runs).map(([id,s])=>id+' → '+s.passages[3].length).join('   /   ')} plaques</small></div>
    </div>`
  const el = selector => element.querySelector('.ib '+selector)
  const play=el('[data-play]'), slider=el('input')
  let key='A', t=0, frame=null, since=0
  function seek(time) {
    t=Math.min(time,48)
    const {bin,passages}=advance(start(),trials[key],t)
    const n=passages[3].length
    slider.value=t
    el('output').textContent=''
    const values=[(Math.floor(10*t)/10).toFixed(1).replace('.',',')+' s', trials[key].cap ? 'Bac '+bin+'/2' : 'Direct', n+' plaque'+(n>1?'s':'')]
    for (const v of values) {
      const span=document.createElement('span')
      span.textContent=v
      el('output').append(span)
    }
    el('[data-head]').setAttribute('transform','translate('+(68+t*5)+' 0)')
    el('[data-shade]').setAttribute('width',(48-t)*5+7)
    el('[data-shade]').setAttribute('x',68+t*5+5)
    play.textContent=frame!==null?'Pause':t===48?'Rejouer ×4':'Lire ×4'
  }
  function stop(time) {
    cancelAnimationFrame(frame)
    frame=null
    seek(time)
  }
  function select(id) {
    key=id
    element.querySelectorAll('.ib [data-trial]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.trial===key)))
    el('[data-chart]').innerHTML=chart(id)
    el('[data-info]').textContent=trials[id].info
    el('[data-summary]').textContent='Sorties à '+runs[key].passages[3].join(' · ')+' s'
    stop(0)
  }
  function update(now) {
    const time=(now-since)/250
    if(time>=48) return stop(48)
    seek(Math.max(0,time))
    frame=requestAnimationFrame(update)
  }
  play.onclick=()=>{
    if(frame!==null) return stop(t)
    since=performance.now()-(t===48?0:t*250)
    frame=requestAnimationFrame(update)
  }
  slider.oninput=()=>stop(Number(slider.value))
  el('[data-end]').onclick=()=>stop(48)
  el('[data-reset]').onclick=()=>stop(0)
  element.querySelectorAll('.ib [data-trial]').forEach(b=>b.onclick=()=>select(b.dataset.trial))
  select('A')
  return ()=>cancelAnimationFrame(frame)
}
