import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'

execFileSync('scripts/build', ['--vercel'], {stdio:'inherit'})
const html = readFileSync('dist/index.html', 'utf8')
for (const [,path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (/^(#|https:\/\/)/.test(path)) continue
  assert.ok(path.startsWith('/_boutme/'), path)
  assert.ok(existsSync('dist'+path.split('#')[0]), path)
}
assert.ok(existsSync('dist/_boutme/boutme.wasm'))
assert.ok(!existsSync('dist/_boutme/index.html'))
console.log('PASS Vercel asset isolation')
