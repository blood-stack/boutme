import { createRequire } from 'node:module'
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)('playwright')
const browser = await chromium.launch({channel:'chrome', args:['--enable-unsafe-swiftshader']})

async function measure(url) {
  const page = await browser.newPage({viewport:{width:1440, height:900}})
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', {cacheDisabled:true})
  let bytes = 0
  cdp.on('Network.loadingFinished', event => bytes += event.encodedDataLength)
  await page.addInitScript(() => {
    window.shifts = 0
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.shifts += entry.value
    }).observe({type:'layout-shift', buffered:true})
  })
  await page.goto(url)
  await page.waitForTimeout(1400)
  const result = await page.evaluate(async transferred => {
    const frame = () => new Promise(requestAnimationFrame)
    const round = n => Math.round(n*10)/10
    function stats(samples) {
      const sorted = samples.map(round).sort((a,b)=>a-b)
      return {median:sorted[Math.floor(sorted.length/2)], p95:sorted[Math.ceil(sorted.length*.95)-1]}
    }
    const times = []
    for (let i = 0; i <= 90; i++) times.push(await frame())
    const fluid = document.querySelector('#fluid-canvas')
    const metrics = {
      loadMs:round(performance.getEntriesByType('navigation')[0].loadEventEnd),
      transferred, cls:Math.round(window.shifts*1000)/1000,
      fps:round(90000/(times[90]-times[0])),
      frameMs:stats(times.slice(1).map((time,i)=>time-times[i])),
      fluid:fluid && [fluid.dataset.state,fluid.width,fluid.height]
    }
    // Start in rAF and time through the next frame boundary, including the DOM update.
    async function measureChange(trigger, ready) {
      const samples = []
      for (let i=0; i<12; ++i) {
        await frame()
        const before = performance.now()
        trigger(i)
        do {
          await frame()
          if (performance.now()-before > 3000) throw Error('No visible response to ' + trigger)
        } while (!ready(i))
        samples.push(performance.now()-before)
      }
      return stats(samples)
    }
    const focused = () => document.querySelector(fluid ? '.tile.focused' : '.shadow-2xl[class*="accent-color"]')
    let previous
    metrics.tabMs = await measureChange(() => {
      previous = focused()
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {key:'Tab',bubbles:true,cancelable:true}))
    }, () => focused() !== previous)
    if (fluid) {
      const nav = name => document.querySelector('nav a[href="#'+name+'"]').click()
      metrics.navigationMs = await measureChange(i => nav(i%2?'about':'portfolio'),
        i => !document.getElementById(i%2?'about':'portfolio').hidden)
      nav('portfolio')
      const search = document.querySelector('input[type=search]')
      metrics.filterMs = await measureChange(i => {
        search.value = i%2 ? '' : 'fondly'
        search.dispatchEvent(new Event('input', {bubbles:true}))
      }, i => document.querySelector('.project-list a')?.hash === (i%2 ? '#portfolio/bloodstack' : '#portfolio/fondly'))
    }
    return metrics
  }, bytes)
  await page.close()
  return result
}
try {
  for (const url of process.argv.slice(2)) console.log(JSON.stringify({chrome:browser.version(), url, ...await measure(url)}))
} finally { await browser.close() }
