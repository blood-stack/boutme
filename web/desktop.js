import { loadState } from './state.js'
import { startFluid } from './fluid.js'
import { createExplorer } from './explorer.js'
import { setupBitty } from './bitty.js'
import { monitor } from './performance.js'

const root = document.documentElement
const byId = id => document.getElementById(id)
const canvas = byId('fluid-canvas')
const desktop = document.querySelector('.desktop')
const tiles = [...document.querySelectorAll('.tile')]
const main = byId('main')
const viewport = byId('viewport')
const wide = matchMedia('(min-width: 1024px)')
const maximize = byId('maximize')
const dialog = byId('monitor')
const time = new Intl.DateTimeFormat('en-CA', {hour:'2-digit', minute:'2-digit', hourCycle:'h23', timeZone:'America/Toronto'})
function clock() {
  if (!document.hidden) byId('time').textContent = time.format(new Date())
}
clock()
setInterval(clock, 10000)
document.addEventListener('visibilitychange', clock)

function appearance(api) {
  const key = 'boutme.appearance'
  let raw
  try { raw = JSON.parse(localStorage.getItem(key)) } catch { /* Storage may be unavailable. */ }
  let settings = api.settings(raw)
  const inputs = document.querySelectorAll('.controls input')
  function apply() {
    for (const input of inputs) {
      const value = settings[input.name]
      if (input.type === 'checkbox') input.checked = value
      else {
        input.value = value
        input.style.setProperty('--fill', (100 * value / input.max) + '%')
        document.querySelector('output[for=' + input.id + ']').value = value + '%'
      }
    }
    root.style.setProperty('--fluid', settings.fluid / 100)
    root.style.setProperty('--alpha', 1 - settings.transparency / 100)
    canvas.hidden = !settings.fluid
    desktop.classList.toggle('flat', !settings.shadows)
    desktop.classList.toggle('square', !settings.rounded)
    desktop.classList.toggle('dim', settings.dim)
  }
  function update(values) {
    settings = api.settings(values)
    apply()
    try { localStorage.setItem(key, JSON.stringify(settings)) } catch { /* Keep in memory for this visit. */ }
  }
  for (const input of inputs) input.oninput = () => {
    update({...settings, [input.name]: input.type === 'checkbox' ? input.checked : input.valueAsNumber})
  }
  byId('reset-fluid').onclick = () => update({...settings, fluid:undefined})
  byId('reset-beam').onclick = () => update({fluid:settings.fluid})
  apply()
}

function zoom(on) {
  desktop.classList.toggle('maximized', on)
  maximize.querySelector('use').setAttribute('href', on ? 'icons.svg#shrink' : 'icons.svg#expand')
  maximize.ariaLabel = maximize.title = on ? 'Restore windows' : 'Maximize window'
}
maximize.onclick = () => zoom(!desktop.classList.contains('maximized'))
wide.onchange = () => zoom(false)

function navigation(api) {
  const play = byId('play-bullet')
  const player = play.parentElement
  play.onclick = () => {
    const game = document.createElement('iframe')
    game.title = 'Bullet, a rooftop sniper game'
    game.src = 'https://bloodstack.dev/bullet/'
    game.allowFullscreen = true
    player.replaceChildren(game)
    game.focus({preventScroll:true})
  }
  const showProjects = createExplorer(byId('portfolio'), api)
  let active = main
  function select(tile) {
    if (!tile || tile === active) return
    active.classList.remove('focused')
    active = tile
    active.classList.add('focused')
  }
  desktop.addEventListener('focusin', e => select(e.target.closest('.tile')))
  desktop.addEventListener('pointerdown', e => select(e.target.closest('.tile')))
  byId('open-bps').onclick = () => dialog.showModal()

  function route(move = true) {
    if (dialog.open) dialog.close()
    const [name, slug] = location.hash.slice(1).split('/')
    if (['beam', 'fluid', 'bps', 'main'].includes(name)) {
      zoom(false)
      const tile = byId(name)
      tile.focus()
      if (!wide.matches) tile.scrollIntoView({block:'center'})
      if (name === 'bps') dialog.showModal()
      return
    }
    const view = api.view(name)
    if (view !== 'about' && !play.isConnected) player.replaceChildren(play)
    for (const section of viewport.querySelectorAll('.view')) section.hidden = section.id !== view
    for (const link of document.querySelectorAll('nav a')) {
      if (link.hash === '#' + view) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
    }
    document.querySelector('.path').textContent = '~/' + view
    document.title = view === 'about' ? 'Kevin Mok · Applied AI Engineer' : view + ' · Kevin Mok'
    viewport.scrollTop = 0
    if (move) {
      main.focus({preventScroll:true})
      if (!wide.matches) window.scrollTo(0,0)
    }
    if (view === 'portfolio') showProjects(slug)
  }
  function go(hash) {
    if (location.hash !== hash) history.pushState(null, '', hash)
    route()
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]')
    if (!link || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return
    e.preventDefault()
    go(link.hash)
  })
  addEventListener('hashchange', () => route())
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || dialog.open || e.target.matches('input, textarea, [contenteditable]')) return
    if (e.key === '/') {
      e.preventDefault()
      if (!main.querySelector('.view:not([hidden]) input[type=search]')) go('#portfolio')
      main.querySelector('input[type=search]').focus()
      return
    }
    if (e.key === 'Escape') {
      if (desktop.classList.contains('maximized')) zoom(false)
      else active.focus()
    }
    if (!wide.matches || desktop.classList.contains('maximized')) return
    if (e.key === 'Enter' && e.target === active) {
      active.querySelector('a, button, input')?.focus()
      return
    }
    const tileTab = e.key === 'Tab' && (e.target === document.body || e.target.classList.contains('tile'))
    if (tileTab || ['h','j','k','l'].includes(e.key)) {
      const key = tileTab ? (e.shiftKey ? 'prev' : 'next') : e.key
      e.preventDefault()
      tiles[api.navigate(tiles.indexOf(active), key)].focus()
    }
  })
  route(Boolean(location.hash))
}

try {
  const api = await loadState()
  appearance(api)
  setupBitty(api)
  navigation(api)
  monitor(api)
  root.dataset.ready = 'true'
} catch (error) {
  byId('unavailable').hidden = false
  console.error(error)
}
startFluid(canvas)
