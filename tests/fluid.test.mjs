import test from 'node:test'
import assert from 'node:assert/strict'
import { startFluid, swipeVelocity } from '../web/fluid.js'

test('swipes start stronger, respond to speed and coast to rest', () => {
  const fast = swipeVelocity(0, 10, 16)
  assert.ok(fast > 10)
  assert.ok(fast > swipeVelocity(0, 10, 32))
  const coast = swipeVelocity(fast, 0, 16)
  assert.ok(coast > 0 && coast < fast)
  assert.equal(swipeVelocity(coast, 0, 1000), 0)
  assert.ok(swipeVelocity(fast, -20, 16) < 0)
  assert.equal(swipeVelocity(0, 1000, 1), 64)
})

test('same swipe and coast at 60 and 120 Hz', () => {
  const once = swipeVelocity(0, 10, 16)
  const twice = swipeVelocity(swipeVelocity(0, 5, 8), 5, 8)
  assert.ok(Math.abs(once - twice) < 1e-9)
  assert.ok(Math.abs(swipeVelocity(once, 0, 16) -
    swipeVelocity(swipeVelocity(twice, 0, 8), 0, 8)) < 1e-9)
})

test('missing WebGL2 leaves the static wallpaper visible', async () => {
  const canvas = { dataset: {}, getContext: () => null }
  await startFluid(canvas)
  assert.equal(canvas.dataset.state, 'fallback')
  assert.equal(canvas.dataset.ready, undefined)
})

test('Blood renders a still frame, suspends and lowers resolution on slow displays', async () => {
  const motion = Object.assign(new EventTarget(), { matches: true })
  const canvas = Object.assign(new EventTarget(), { dataset: {}, clientWidth: 1920, clientHeight: 1080 })
  let raf, hiddenChanged, pixels, grainBytes
  const gl = {
    getProgramParameter: () => true,
    bufferSubData(target, offset, data, start, length) { grainBytes = length ?? data.byteLength },
    texSubImage2D(...args) { pixels = args.at(-1) }
  }
  canvas.getContext = () => new Proxy(gl, { get: (obj, key) => obj[key] ?? (() => {}) })
  const { readFile } = await import('node:fs/promises')
  Object.assign(globalThis, {
    document: new EventTarget(), innerWidth: 1920, devicePixelRatio: 2,
    addEventListener() {}, matchMedia: () => motion,
    fetch: async url => new Response(await readFile(url)),
    requestAnimationFrame(fn) { raf = fn; return 1 },
    cancelAnimationFrame() { raf = undefined },
    MutationObserver: class { constructor(fn) { hiddenChanged = fn } observe() {} }
  })
  await startFluid(canvas)
  assert.equal(canvas.dataset.state, 'reduced')
  assert.ok(pixels.some((byte, i) => i % 4 === 3 && byte > 80))
  assert.equal(raf, undefined)
  motion.matches = false
  motion.dispatchEvent(new Event('change'))
  assert.equal(canvas.dataset.ready, 'true')
  const width = canvas.width
  assert.deepEqual([width, canvas.height], [3840, 2160])
  const initial = grainBytes
  for (let i = 1; i <= 60; ++i) raf(i * 1000 / 60)
  assert.equal(canvas.width, width)
  assert.equal(grainBytes, initial)
  for (let i = 1; i <= 60; ++i) raf(1000 + i * 35)
  assert.ok(canvas.width < width)
  for (let i = 1; i <= 90; ++i) raf(3100 + i * 35)
  assert.deepEqual([canvas.width, canvas.height], [1920, 1080], 'keep at least half resolution')
  assert.ok(grainBytes < initial, 'simulate fewer grains under sustained load')
  assert.ok(grainBytes >= initial / 3, 'preserve the 512-particle minimum')
  for (let i = 1; i <= 600; ++i) raf(6250 + i * 1000 / 60)
  assert.equal(canvas.width, width, 'recover native resolution after sustained smooth frames')
  assert.equal(grainBytes, initial)
  document.hidden = true
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(raf, undefined)
  document.hidden = false
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(typeof raf, 'function')
  canvas.hidden = true
  hiddenChanged()
  assert.equal(raf, undefined)
  canvas.hidden = false
  hiddenChanged()
  assert.equal(typeof raf, 'function')
  canvas.dispatchEvent(new Event('webglcontextlost'))
  assert.equal(canvas.dataset.state, 'fallback')
  assert.equal(raf, undefined)
})
