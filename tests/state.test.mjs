import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'
import {loadState} from '../web/state.js'

const api = await loadState(await readFile(new URL('../dist/boutme.wasm', import.meta.url)))

test('keyboard navigation and routes cross the WASM boundary', () => {
  assert.equal(api.navigate(0, 'l'), 1)
  assert.equal(api.navigate(5, 'h'), 0)
  assert.equal(api.navigate(5, 'j'), 1)
  assert.equal(api.navigate(1, 'k'), 5)
  assert.equal(api.navigate(0, 'prev'), 5)
  assert.equal(api.navigate(5, 'next'), 0)
  assert.equal(api.cycle(0, -8, 3), 1)
  assert.equal(api.cycle(4, 1, 0), 0)
  for (const name of ['about', 'portfolio', 'bitty', 'contact']) assert.equal(api.view(name), name)
  assert.equal(api.view('unknown'), 'about')
})

test('search combines substring and category over UTF-8 strings', () => {
  assert.equal(api.matches('AI · Bitty', 'itTY', 5, 4), true)
  assert.equal(api.matches('AI · Bitty', 'itTY', 5, 2), false)
  assert.equal(api.matches('BPS', 'beam', 5, 0), false)
  assert.equal(api.matches('BPS', '', 0, 0), true)
  assert.equal(api.matches('RÉSUMÉ', 'résumé', 0, 0), true)
})

test('Bitty preserves odd splits and shares overflow rectangles', () => {
  assert.deepEqual(api.layout(385, 64, 3, 8, 8), {stackedFrom: 3, rects: [
    {x: 0, y: 0, w: 193, h: 64}, {x: 193, y: 0, w: 192, h: 32}, {x: 193, y: 32, w: 192, h: 32}
  ]})
  const {rects, stackedFrom} = api.layout(960, 600, 12, 16, 32)
  assert.equal(stackedFrom, 3)
  assert.equal(rects.length, 12)
  assert.deepEqual(rects[3], rects[11])
  assert.deepEqual(api.layout(1, 1, 0, 0, 0), {rects: [], stackedFrom: 0})
})

test('persisted fields are validated independently without type coercion', () => {
  const defaults = {fluid: 55, transparency: 22, shadows: true, rounded: true, dim: false}
  assert.deepEqual(api.settings(null), defaults)
  assert.deepEqual(api.settings({fluid: '0', transparency: 71, shadows: 0, dim: 'yes'}), defaults)
  const valid = {fluid: 85, transparency: 0, shadows: false, rounded: false, dim: true}
  assert.deepEqual(api.settings(valid), valid)
  assert.deepEqual(api.settings({fluid: 0, dim: 1}), {...defaults, fluid: 0})
})

test('frame rates use elapsed milliseconds and reject unavailable samples', () => {
  assert.deepEqual(api.metrics(60, 1000), {fps: 60, frameMs: 16.7})
  assert.deepEqual(api.metrics(5, 80), {fps: 63, frameMs: 16})
  for (const args of [[0, 1000], [5, 0], [1, NaN], [3, Infinity], [-1, 16]]) {
    assert.deepEqual(api.metrics(...args), {fps: 0, frameMs: 0})
  }
})
