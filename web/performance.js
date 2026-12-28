export function monitor(api) {
  const charts = document.querySelectorAll('.chart')
  const dialog = document.getElementById('monitor')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const history = []
  const put = (key, value) => {
    for (const el of document.querySelectorAll('[data-' + key + ']')) el.textContent = value
  }
  function draw(chart) {
    if (!chart.clientWidth) return
    const ctx = chart.getContext('2d')
    const {width, height} = chart
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = '#fd3452'
    const step = width / 48
    for (let i = 0; i < history.length; i++) {
      const fraction = Math.min(1, history[i] / 40)
      ctx.fillRect((48-history.length+i)*step, height, step*.76, -height*fraction)
    }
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
