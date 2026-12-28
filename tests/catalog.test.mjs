import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { projects, categories, collection, filterProjects } from '../web/catalog.js'
import { createExplorer } from '../web/explorer.js'

const personal = ['job-search-ops', 'track-codex-sessions', 'quotarev', 'fondly', 'ranger-tui',
  'nextjs-chess-analytics', 'spotify-library-intelligence-dashboard', 'sliding-window']
const blood = ['bitty', 'banger', 'bond', 'bssh', 'beam', 'bps']

test('exact reviewed public allowlist, substantive details and local demos', () => {
  assert.equal(typeof createExplorer, 'function')
  assert.equal(collection.repo, 'blood-stack/bloodstack-site')
  assert.deepEqual(projects.map(p => p.repo), [
    ...personal.map(name => 'Kevin-Mok/' + name), ...blood.map(name => 'blood-stack/' + name)
  ])
  for (const p of projects) {
    assert.equal(p.slug, p.repo.split('/')[1])
    assert.ok(p.tech && p.purpose && p.evidence && p.name)
    if (p.image) {
      const file = readFileSync(new URL('../web/projects/' + p.slug + '.' + p.image.split('.').pop(), import.meta.url))
      assert.ok(file.length > 1000 && file.length < 500000 && p.alt)
      assert.ok(file[0] === 0x89 || file[0] === 0xff)
    } else if (p.demo) assert.ok(['#bitty', '#beam', '#bps'].includes(p.demo))
    else assert.ok(p.steps.length > 1 && p.steps.every(s => s.length > 5))
  }
})

test('featured groups Bloodstack once, search and categories can find nested projects', () => {
  const api = { matches: (text, query, mask, category) =>
    (!category || (category & mask)) && text.toLowerCase().includes(query.toLowerCase()) }
  const find = (query, category = 'Featured') =>
    filterProjects(api, query, categories[category]).map(p => p.slug)
  assert.deepEqual(find(''), ['bloodstack', ...personal])
  assert.deepEqual(find('', 'Bloodstack'), blood)
  assert.deepEqual(find('Bloodstack'), blood)
  assert.deepEqual(find('  BSSH '), ['bssh'])
  assert.deepEqual(find('rust', 'AI'), ['quotarev'])
  assert.deepEqual(find('Spotify', 'Web'), ['spotify-library-intelligence-dashboard'])
  assert.deepEqual(find('', 'Education'), ['sliding-window'])
  assert.deepEqual(find('ranger', 'Linux'), ['ranger-tui', 'banger'])
  assert.deepEqual(find('no-such-project'), [])
})
