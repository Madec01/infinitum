import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance,start,trials} from './bench.js'

for (const [id,expected] of Object.entries({
  A:[24,48], B:[8,16,24,32,40,48], C:[12,18,24,36,42,48]
})) {
  test('Cadence '+id+' • avance rapide, 30 Hz, 60 Hz et reprise à 48 s',()=>{
    const trial=trials[id]
    const full=advance(start(),trial,48)
    assert.deepEqual(full.passages[3],expected)
    assert.equal(full.bin,0)
    assert.deepEqual(full.passages[0],[8,16,24,32,40,48])
    for(const fps of [30,60]){
      const state=start()
      for(let f=0;f<=48*fps;f++){
        advance(state,trial,f/fps)
        assert.equal(state.passages[3].length,expected.filter(t=>t*fps<=f).length)
        assert.ok(state.bin<=trial.cap && state.bin>=0)
      }
      assert.deepEqual(state,full)
      assert.deepEqual(advance(JSON.parse(JSON.stringify(state)),trial,48),full)
    }
  })
}
test('Le bac reprend avant une arrivée simultanée',()=>{
  const state=advance(start(),trials.C,23.99)
  assert.equal(state.bin,0)
  advance(state,trials.C,24)
  assert.equal(state.bin,0)
  assert.deepEqual(state.passages[3],[12,18,24])
})
