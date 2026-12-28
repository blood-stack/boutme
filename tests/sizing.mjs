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
      return over
    })
    if (result.length) issues.push([width,height,result])
  }
  assert.deepEqual(issues, [])
  console.log('PASS desktop sizing and contents alignment at 8 sizes')
} finally { await chrome.close() }
