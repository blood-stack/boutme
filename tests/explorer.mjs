import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { projects } from '../web/catalog.js'

const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)('playwright')
const chrome = await chromium.launch({channel:'chrome', args:['--enable-unsafe-swiftshader']})
try {
  const page = await chrome.newPage({reducedMotion:'reduce', viewport:{width:1280,height:800}})
  const url = process.argv[2]
  await page.goto(url+'#portfolio')
  await page.waitForSelector('.project-feature')
  const preview = page.getByRole('button', { name:/Split pane/ })
  assert.equal(await preview.count(), 1, 'interactive collection preview')
  const tiles = page.locator('.project-tiles i')
  const count = await tiles.count()
  await preview.click()
  assert.equal(await tiles.count(), count + 1)
  assert.equal(await page.locator('.project-feature a[href="https://bloodstack.dev/"]').count(), 1)
  await page.getByRole('button', {name:'Education',exact:true}).click()
  assert.equal(await page.locator('.project-list a').count(),1)
  await page.locator('input[type=search]').fill('not-in-this-category')
  assert.match(await page.locator('.project-list').innerText(),/No matching projects/)
  await page.keyboard.press('Escape')
  await page.getByRole('button', {name:'Bloodstack',exact:true}).click()
  await page.waitForURL(url+'#portfolio/bloodstack')
  await page.waitForSelector('.project-list a[href="#portfolio/bond"]')
  assert.equal(await page.locator('.project-list a').count(),6)
  for (const project of projects) {
    await page.goto(url+'#portfolio/'+project.slug)
    const article = page.locator('.project-detail')
    await article.getByRole('heading', {name:project.name, exact:true}).waitFor()
    assert.equal(await article.locator('a[href="https://github.com/'+project.repo+'"]').count(), 1)
    if (project.image) {
      await article.locator('img').evaluate(img=>img.decode())
    } else if (project.steps) {
      await article.getByRole('button').click()
      assert.equal(await article.locator('.project-example p').textContent(), project.steps[1])
    } else {
      await article.locator('a[href="'+project.demo+'"]').click()
      if (project.demo === '#bitty') await page.waitForSelector('#panes button')
      if (project.demo === '#beam') assert.equal(await page.evaluate(()=>document.activeElement.id),'beam')
      if (project.demo === '#bps') {
        await page.waitForSelector('dialog[open]')
        await page.keyboard.press('Escape')
      }
    }
  }
  console.log('PASS preview, categories, empty results and 14 deep links with demos')
} finally { await chrome.close() }
