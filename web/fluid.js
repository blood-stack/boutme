// Adapted from Bloodstack 57611ba. The simulation is Blood's own (site/airlock, MIT,
// Copyright (c) 2026 Anomaly), compiled to fluid.wasm. The drawing is adapted from
// site/Finale.tsx: the same wet light with dimmed, red-tinted highlights.
const HOLD = 200 // ms before a press counts as a hold, as on blood-lang.org
const W = 896, H = 416, cols = W / 4, rows = H / 4, cells = cols * rows

const lighting = `
float shine(vec3 r, vec3 center, vec3 spread) { vec3 d = (r - center) / spread; return exp(-dot(d, d)); }
vec4 light(vec3 normal) {
  vec3 raw = normal * 255. - vec3(128., 128., 0.);
  vec3 n = dot(raw, raw) > 1e-6 ? normalize(raw) : vec3(0., 0., 1.);
  vec3 r = 2. * n * n.z - vec3(0, 0, 1);
  float sun = max(0., dot(n, vec3(-.56, -.77, .30)));
  float rim = pow(1. - n.z, 2.);
  float ruby = .43 + .48 * sun * sun + .45 * pow(max(0., dot(n.xy, vec2(.36, .91))), 3.) + .31 * rim;
  float spec = 1.28 * shine(r, vec3(-.41, -.78, .47), vec3(.38, .109, .6))
             + .42 * shine(r, vec3(-.46, -.76, .54), vec3(.68, .29, .82))
             + .91 * shine(r, vec3(-.88, -.18, -.17), vec3(.095, .31, .70))
             + .64 * shine(r, vec3(.62, .63, -.44), vec3(.31, .11, .65)) + rim * sun * 1.4;
  vec3 red = vec3(.97, .037, .114) * (.65 + .35 * ruby);
  return vec4(mix(red, vec3(1., .52, .52), smoothstep(.07, 1., spec)), .1 + .87 * ruby + .42 * spec);
}`

const vertex = `#version 300 es
${lighting}
layout(location=0) in vec3 grain;
uniform highp sampler2D surface;
uniform vec2 crop;
uniform float pointScale;
uniform bool film;
out vec4 ink;
out vec2 at;
void main() {
  if (film) {
    vec2 xy = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    at = .5 + (vec2(xy.x, 1. - xy.y) - .5) * crop;
    gl_Position = vec4(2. * xy - 1., 0, 1);
    return;
  }
  vec2 uv = grain.xy / vec2(${W}., ${H}.);
  vec4 s = texture(surface, uv + .5 / vec2(textureSize(surface, 0)));
  float wet = smoothstep(.12, .22, s.a);
  vec4 lit = light(s.rgb);
  float noise = fract(sin(float(gl_VertexID) * 12.9898) * 43758.5453);
  ink = vec4(lit.rgb, 1.) * wet;
  gl_Position = vec4((uv - .5) * vec2(2, -2) / crop, 0, 1);
  gl_PointSize = max(1., pointScale * clamp(lit.a + .46 * (noise - .5), .13, 1.15));
}`
const fragment = `#version 300 es
precision highp float;
${lighting}
in vec4 ink;
in vec2 at;
uniform bool film;
uniform highp sampler2D surface;
out vec4 color;
void main() {
  if (film) {
    vec4 s = texture(surface, at);
    // Resolve the fluid boundary in screen pixels even on a coarse density grid.
    float edge = max(fwidth(s.a), .01);
    float wet = smoothstep(.15 - edge, .15 + edge, s.a);
    if (wet == 0.) { color = vec4(0.); return; }
    vec4 lit = light(s.rgb);
    float gloss = smoothstep(.735, 1.16, lit.a);
    float fill = mix(min(1., lit.a * lit.a), .19 + .81 * gloss * gloss, smoothstep(.19, .88, s.a));
    color = vec4(lit.rgb, 1.) * wet * fill;
    return;
  }
  float d = length(gl_PointCoord - .5);
  color = ink * (1. - smoothstep(.35, .5, d));
}`

function build(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  return program
}

// Express velocity in pool units per 60 Hz frame, independent of display refresh.
export function swipeVelocity(previous, distance, ms) {
  const target = distance * 2.5 * (1000 / 60) / ms
  const blend = 1 - Math.exp(-ms / (distance ? 24 : 90))
  const speed = previous + (target - previous) * blend
  return Math.abs(speed) < .05 ? 0 : Math.max(-64, Math.min(64, speed))
}

export async function startFluid(canvas) {
  canvas.dataset.state = 'fallback'
  try {
    await initialize(canvas)
  } catch (error) {
    console.warn('Fluid unavailable, keeping static wallpaper', error)
  }
}

async function initialize(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false })
  if (!gl) return
  const response = await fetch(new URL('fluid.wasm', import.meta.url))
  if (!response.ok) throw Error(`fluid.wasm HTTP ${response.status}`)
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer())
  const sim = instance.exports
  const per = 5
  const capacity = innerWidth < 700 ? 1024 : 1536
  let count = capacity
  let total = count * per
  const stride = sim.airlock_grain_size()
  const drops = sim.blood_alloc(sim.airlock_particle_size() * count, 16)
  const field = sim.blood_alloc(cells * 12, 16)
  const pixels = sim.blood_alloc(cells * 4, 16)
  const grains = sim.blood_alloc(stride * total, 16)
  const image = new Uint8Array(sim.memory.buffer, pixels, cells * 4)
  const marks = new Uint8Array(sim.memory.buffer, grains, stride * total)
  sim.airlock_pour(drops, count)
  sim.airlock_seed(drops, count, grains, total, field, cells * 3)

  const program = build(gl)
  const film = gl.getUniformLocation(program, 'film')
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, cols, rows)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, marks.byteLength, gl.DYNAMIC_DRAW)
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0)
  gl.enableVertexAttribArray(0)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const portrait = matchMedia('(orientation: portrait)')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let x = W / 2, y = H / 2, dx = 0, dy = 0, pressed = 0, time = 0, last = 0, frame = 0

  let lost = false
  let vx = 0, vy = 0
  function resetSwipe() {
    dx = dy = vx = vy = 0
  }

  function draw(dt, ms) {
    const pull = pressed && performance.now() - pressed > HOLD
    if (dt) {
      vx = swipeVelocity(vx, dx, ms)
      vy = swipeVelocity(vy, dy, ms)
      sim.airlock_flow(drops, count, x, y, vx, vy, pull ? 1 : 0, time, dt)
      sim.airlock_grains(drops, count, grains, total, field, cells * 3, dt)
      time += dt / 60
      dx = dy = 0
    }
    sim.airlock_surface(drops, count, field, cells * 3, pixels, cells * 4)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, marks, 0, stride * total)
    gl.disable(gl.BLEND)
    gl.uniform1i(film, 1)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.enable(gl.BLEND)
    gl.uniform1i(film, 0)
    gl.drawArrays(gl.POINTS, 0, total)
  }

  // Crop the pool in the shader instead of shading the overscan outside the window.
  let cropX, cropY
  const levels = [1, .75, .5]
  let level = 0, slow = 0, samples = 0, stable = 0
  function resize() {
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight)
    const zoom = 1.2 * Math.max(w / W, h / H)
    cropX = w / (zoom * W)
    cropY = h / (zoom * H)
    const scale = Math.min(devicePixelRatio, 3840 / w, 2160 / h) * levels[level]
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(gl.getUniformLocation(program, 'crop'), cropX, cropY)
    gl.uniform1f(gl.getUniformLocation(program, 'pointScale'), Math.min(3, zoom * scale))
  }
  function animate(now) {
    frame = requestAnimationFrame(animate)
    const ms = last ? now - last : 1000 / 60
    last = now
    if (ms > 20) slow++
    if (++samples === 30) {
      stable = slow <= 1 ? stable + 1 : 0
      const next = slow >= 4 ? Math.min(level + 1, levels.length - 1)
        : stable >= 5 ? Math.max(level - 1, 0) : level
      if (next !== level) {
        level = next
        stable = 0
        count = Math.round(capacity * levels[level])
        total = count * per
        resize()
      }
      samples = slow = 0
    }
    draw(Math.min(.7, ms * .033), ms)
  }
  function sync() {
    if (lost) return
    cancelAnimationFrame(frame)
    cancel()
    last = samples = slow = stable = 0
    if (document.hidden || canvas.hidden) {
      canvas.dataset.state = 'paused'
      return
    }
    resize()
    draw(0)
    canvas.dataset.ready = 'true'
    canvas.dataset.state = still.matches ? 'reduced' : 'active'
    if (!still.matches) frame = requestAnimationFrame(animate)
  }
  // The canvas sits behind the page, so the window listens and links keep working.
  function point(clientX, clientY, moving) {
    if (canvas.dataset.state !== 'active') return
    const box = canvas.getBoundingClientRect()
    let u = (clientX - box.left) / box.width, v = (clientY - box.top) / box.height
    // fluid.css turns the pool a quarter turn clockwise in a tall window.
    if (portrait.matches) [u, v] = [v, 1 - u]
    u = (.5 + (u - .5) * cropX) * W
    v = (.5 + (v - .5) * cropY) * H
    if (moving) {
      dx += u - x
      dy += v - y
    } else resetSwipe()
    x = u
    y = v
  }
  const splash = () => {
    if (canvas.dataset.state !== 'active') return
    sim.airlock_splash(drops, count, x, y, 18)
  }
  const release = () => { pressed = 0 }
  const quiet = { passive: true }
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') point(e.clientX, e.clientY, true) }, quiet)
  addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.button) return
    point(e.clientX, e.clientY)
    pressed = performance.now()
    splash()
  }, quiet)
  addEventListener('pointerup', e => { if (e.pointerType !== 'touch') release() }, quiet)
  // Touch events keep arriving while the page scrolls; pointer events stop.
  let from = null
  addEventListener('touchstart', e => {
    const t = e.touches[0]
    point(t.clientX, t.clientY)
    from = [t.clientX, t.clientY]
    pressed = performance.now()
  }, quiet)
  addEventListener('touchmove', e => {
    const t = e.touches[0]
    point(t.clientX, t.clientY, true)
    if (from && Math.hypot(t.clientX - from[0], t.clientY - from[1]) > 10) from = null
  }, quiet)
  addEventListener('touchend', () => {
    // A finger may be starting a scroll, so a tap counts only when it lifts.
    if (from && performance.now() - pressed < HOLD) splash()
    from = null
    release()
  }, quiet)
  const cancel = () => { release(); from = null; resetSwipe() }
  addEventListener('touchcancel', cancel, quiet)
  addEventListener('pointercancel', cancel)
  addEventListener('blur', cancel)
  addEventListener('resize', sync)
  document.addEventListener('visibilitychange', sync)
  still.addEventListener('change', sync)
  new MutationObserver(sync).observe(canvas, { attributeFilter: ['hidden'] })
  canvas.addEventListener('webglcontextlost', () => {
    lost = true
    cancelAnimationFrame(frame)
    delete canvas.dataset.ready
    canvas.dataset.state = 'fallback'
  })
  sync()
}
