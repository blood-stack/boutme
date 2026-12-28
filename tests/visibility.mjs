// Use Chrome's actual tab visibility. Playwright's default focus emulation keeps both pages visible.
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { createInterface } from 'node:readline'
import { once } from 'node:events'
import assert from 'node:assert/strict'

const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)('playwright')
const profile = await mkdtemp(tmpdir() + '/boutme-tabs-')
const chrome = spawn('google-chrome-stable', ['--user-data-dir=' + profile, '--remote-debugging-port=0',
  '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', 'about:blank'])
const exited = once(chrome,'exit')
try {
  const lines = createInterface({input:chrome.stderr})
  let endpoint
  for await (const line of lines) {
    if (line.startsWith('DevTools listening on ')) {
      endpoint = line.split(' ').at(-1)
      break
    }
  }
  assert.ok(endpoint, 'Chrome did not expose a temporary test session')
  const browser = await chromium.connectOverCDP(endpoint, {noDefaults:true})
  const [context] = browser.contexts()
  const [page] = context.pages()
  await page.goto(process.argv[2])
  await page.waitForSelector('#fluid-canvas[data-state=active]')
  const state = () => page.evaluate(() => [document.visibilityState,document.querySelector('#fluid-canvas').dataset.state])
  assert.deepEqual(await state(), ['visible','active'])
  const other = await context.newPage()
  await other.bringToFront()
  await page.waitForFunction(()=>document.hidden, null, {polling:100, timeout:4000})
  assert.deepEqual(await state(), ['hidden','paused'])
  await page.bringToFront()
  await page.waitForSelector('#fluid-canvas[data-state=active]')
  assert.deepEqual(await state(), ['visible','active'])
  console.log('PASS Chrome tabs: visible/active, hidden/paused, visible/active')
  await browser.close()
} finally {
  chrome.kill()
  await exited
  await rm(profile, {recursive:true, force:true})
}
