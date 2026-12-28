// Run against a local build to compare page intervals and actual fluid resolution.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)('playwright')
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=gl'] })
try {
  const cdp = await browser.newBrowserCDPSession()
  const { gpu } = await cdp.send('SystemInfo.getInfo')
  for (const [width, height] of [[1440, 900], [3840, 2160]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    await page.goto(new URL('#about', process.argv[2]).href)
    await page.waitForSelector('#fluid-canvas[data-state=reduced]')
    const canvas = page.locator('#fluid-canvas')
    assert.deepEqual(await canvas.evaluate(c => [c.width, c.height]), [width, height])
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForSelector('#fluid-canvas[data-state=active]')
    await page.waitForTimeout(2000)
    const result = await canvas.evaluate(async c => {
      const frames = [], sizes = new Set(), readings = new Set()
      const fps = document.querySelector('[data-fps]')
      const start = await new Promise(requestAnimationFrame)
      let last = start
      while (last - start < 5000) {
        const now = await new Promise(requestAnimationFrame)
        frames.push(now - last)
        last = now
        sizes.add(c.width + '×' + c.height)
        readings.add(fps.textContent)
        window.dispatchEvent(new PointerEvent('pointermove', {
          clientX: innerWidth * (.5 + .35 * Math.sin(now / 300)), clientY: innerHeight / 2
        }))
      }
      return {
        fps: Math.round(frames.length * 10000 / (last - start)) / 10,
        p95ms: Math.round(frames.sort((a,b) => a-b)[Math.ceil(frames.length * .95)-1] * 10) / 10,
        fluid: [...sizes], bps: [...readings]
      }
    })
    console.log(JSON.stringify({ renderer: gpu.auxAttributes.glRenderer, width, height, ...result }))
    await page.close()
  }
} finally { await browser.close() }
