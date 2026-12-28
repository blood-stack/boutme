export function monitor(api) {
  const charts = document.querySelectorAll('.chart')
  const dialog = document.getElementById('monitor')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const history = []
  const put = (key, value) => {
    for (const el of document.querySelectorAll('[data-' + key + ']')) el.textContent = value
  }
  // A heartbeat trace of the last 48 frame intervals, like bps's CPU wave.
  function draw(chart) {
    if (!chart.clientWidth) return
    const ctx = chart.getContext('2d')
    const {width, height} = chart
    ctx.clearRect(0, 0, width, height)
    if (history.length < 2) return
    const step = width / 48
    const ceiling = 90
    const top = height - 1, span = height - 2
    ctx.beginPath()
    for (let i = 0; i < history.length; i++) {
      const fps = history[i] ? 1000 / history[i] : 0
      const y = top - Math.min(1, fps / ceiling) * span
      const x = (48 - history.length + i) * step + step / 2
      if (i) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
    }
    ctx.strokeStyle = '#fd3452'
    ctx.lineWidth = 1.5
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.shadowColor = '#fd345299'
    ctx.shadowBlur = 6
    ctx.stroke()
  }
  function details() {
    const canvas = document.getElementById('fluid-canvas')
    document.getElementById('renderer').textContent = canvas.dataset.ready
      ? `WebGL2 · ${canvas.width}×${canvas.height} · ${canvas.dataset.state}` : 'Static'
    const paint = performance.getEntriesByName('first-contentful-paint')[0]
    if (paint) document.getElementById('paint').textContent = Math.round(paint.startTime) + ' ms'
  }
  let start, last, frames, frame
  function update(now) {
    if (!start) start = last = now
    else {
      history.push(now-last)
      if (history.length > 48) history.shift()
      last = now
      frames++
    }
    if (now-start >= (still.matches ? 1000 : 400)) {
      const {fps,frameMs} = api.metrics(frames, now-start)
      put('fps', fps)
      put('frame', frameMs.toFixed(1))
      const load = performance.getEntriesByType('navigation')[0]?.loadEventEnd
      if (load) put('load', Math.round(load))
      if (dialog.open) details()
      for (const chart of charts) draw(chart)
      start = now
      frames = 0
    }
    frame = requestAnimationFrame(update)
  }
  function sync() {
    cancelAnimationFrame(frame)
    start = frames = 0
    if (!document.hidden) frame = requestAnimationFrame(update)
  }
  document.addEventListener('visibilitychange', sync)
  dialog.addEventListener('toggle', () => {
    if (dialog.open) {
      details()
      draw(dialog.querySelector('canvas'))
    }
  })
  sync()
}
