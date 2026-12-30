import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const html = readFileSync(new URL('../web/index.html', import.meta.url), 'utf8')

test('Every link except an in-page anchor opens in a new tab', () => {
  const anchors = [...html.matchAll(/<a\b[^>]*>/g)].map(match => match[0])
  const away = anchors.filter(tag =>
    /href="(?!\#)(?!mailto:)(?!tel:)/.test(tag))
  assert.ok(away.length > 10, 'the desktop still links out')
  for (const tag of away) {
    assert.match(tag, /target="_blank"/, tag)
    assert.match(tag, /rel="noopener"/, tag)
  }
  const local = anchors.filter(tag => /href="#/.test(tag))
  assert.ok(local.length > 10, 'the desktop still moves between its own windows')
  for (const tag of local) assert.doesNotMatch(tag, /target="_blank"/, tag)
})
