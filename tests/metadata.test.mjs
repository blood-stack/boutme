import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const index = await readFile('web/index.html', 'utf8')
const build = await readFile('scripts/build', 'utf8')
const ignore = await readFile('.vercelignore', 'utf8')
const card = await readFile('assets/social-preview.png')

function meta(property) {
  const match = index.match(new RegExp(`<meta (?:property|name)="${property}" content="([^"]+)">`))
  return match?.[1]
}

test('the homepage declares a share card with a public image', () => {
  assert.equal(meta('og:type'), 'website')
  assert.equal(meta('og:url'), 'https://kevin-mok.com/')
  assert.equal(meta('og:image'), 'https://kevin-mok.com/_boutme/social-preview.png')
  assert.equal(meta('og:image:width'), '1280')
  assert.equal(meta('og:image:height'), '640')
  assert.ok(meta('og:image:alt'), 'og:image:alt describes the desktop')
  assert.equal(meta('og:title'), 'Kevin Mok · Applied AI Engineer')
  assert.ok(meta('og:description'), 'og:description is present')
})

test('the homepage declares Twitter card fields', () => {
  assert.equal(meta('twitter:card'), 'summary_large_image')
  assert.equal(meta('twitter:image'), 'https://kevin-mok.com/_boutme/social-preview.png')
  assert.ok(meta('twitter:title'), 'twitter:title is present')
})

test('the declared image is the tracked 1280 x 640 card', () => {
  assert.equal(card.readUInt32BE(16), 1280)
  assert.equal(card.readUInt32BE(20), 640)
})

test('the build stages the declared image', () => {
  assert.match(build, /assets\/social-preview\.png/, 'scripts/build copies the card into the build')
})

test('Vercel uploads the card the build copies', () => {
  const lines = ignore.trim().split('\n').map((line) => line.trim())
  assert.ok(
    !lines.includes('assets') || lines.includes('!assets/social-preview.png'),
    '.vercelignore must upload assets/social-preview.png',
  )
})
