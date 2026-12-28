import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)('playwright')
const chrome = await chromium.launch({channel:'chrome'})
try {
  const page = await chrome.newPage({reducedMotion:'reduce'})
  await page.goto(process.argv[2])
  await page.evaluate(()=>document.fonts.ready)
  const issues = []
  for (const [width,height] of [[1024,700],[1280,720],[1366,768],[1440,900],[1536,864],[1600,900],[1920,1080],[2560,1440]]) {
    await page.setViewportSize({width,height})
    const result = await page.evaluate(() => {
      const icons = [...document.querySelectorAll('.files a > svg:first-child')].map(icon => Math.round(icon.getBoundingClientRect().left))
      const over = [...document.querySelectorAll('.tile, #viewport')].filter(t=>t.scrollHeight > t.clientHeight+1).map(t=>t.id)
      if (new Set(icons).size !== 1) over.push('contents alignment')
      const game = document.querySelector('#play-bullet')?.getBoundingClientRect()
      const about = document.querySelector('#about').getBoundingClientRect()
      if (!game || !game.width || Math.abs(game.width - game.height * 16 / 9) > 1 ||
          Math.abs(game.left - about.left) > 1 || Math.abs(game.bottom - about.bottom) > 1) over.push('Bullet placement')
      return over
    })
    if (result.length) issues.push([width,height,result])
  }
  assert.deepEqual(issues, [])
  assert.equal(await page.locator('#about iframe').count(), 0)
  await page.route('https://bloodstack.dev/bullet/', route => route.fulfill({body:'Game'}))
  await page.getByRole('button', {name: /Play Bullet/}).click()
  const game = page.locator('#about iframe[src="https://bloodstack.dev/bullet/"]')
  const desktop = await game.boundingBox()
  assert.ok(Math.abs(desktop.width - desktop.height * 16 / 9) < 1)
  await page.setViewportSize({width:390,height:844})
  const frame = await page.locator('#about iframe').boundingBox()
  assert.ok(frame.width <= 390 && Math.abs(frame.width - frame.height * 16 / 9) < 1)
  assert.deepEqual(await page.locator('.work a').evaluateAll(links => links.map(a => a.href)), ['https://bloodstack.dev/'])
  await page.locator('nav a[href="#portfolio"]').first().click()
  await page.waitForSelector('#portfolio:visible')
  assert.equal(await game.count(), 0)
  console.log('PASS desktop sizing and contents alignment at 8 sizes')
} finally { await chrome.close() }
