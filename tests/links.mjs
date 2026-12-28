import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { projects, collection } from '../web/catalog.js'

const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)
const { chromium } = require('playwright')
const chrome = await chromium.launch({ channel:'chrome' })
const root = 'https://kevin-mok.com'
try {
  const page = await chrome.newPage()
  const site = await page.goto(root + '/resume')
  assert.equal(site.status(), 200)
  await page.locator('a[href^="mailto:"]:visible').first().waitFor()
  const select = page.locator('#pdf-variant')
  const variants = await select.locator('option').evaluateAll(options => options.map(o=>o.value))
  assert.ok(variants.length > 1)
  const links = new Set()
  for (const value of variants) {
    await select.selectOption(value)
    await page.waitForFunction(previous => {
      const link = document.querySelector('a[download]')
      return link && !previous.includes(link.href)
    }, [...links], { timeout:5000 })
    const pdf = await page.locator('a[download]').first().getAttribute('href')
    const url = new URL(pdf, root)
    assert.equal(url.origin,root)
    links.add(url.href)
    const response = await page.request.get(url.href)
    assert.equal(response.status(), 200, pdf)
    const data = await response.body()
    assert.equal(data.subarray(0,5).toString(), '%PDF-', pdf)
    assert.ok(data.subarray(-1024).includes('%%EOF'), pdf)
    console.log('PASS PDF', value, url.pathname, data.length)
  }
  for (const url of [root+'/blog',root+'/projects', 'https://bloodstack.dev/',
    'https://github.com/orgs/blood-stack/repositories',
    ...[collection,...projects].map(p=>'https://github.com/'+p.repo)]) {
    const response = await page.request.get(url)
    assert.equal(response.status(), 200, url)
    assert.equal(response.url(),url)
    await response.dispose()
    console.log('PASS',url)
  }
} finally { await chrome.close() }
