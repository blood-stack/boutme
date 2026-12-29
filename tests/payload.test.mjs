import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync, readFileSync, lstatSync} from 'node:fs'
import {projects} from '../web/catalog.js'

test('release contains only public assets, the reviewed catalog and local application files', () => {
  const files = readdirSync('dist', {recursive:true}).filter(file => !lstatSync('dist/'+file).isDirectory())
  const images = projects.filter(p=>p.image).map(p=>'projects/'+p.slug+'.'+p.image.split('.').pop())
  const expected = [
    'index.html', 'km.svg', 'icons.svg', 'drop.svg', 'work.svg', 'bullet.jpg', 'kevin.webp',
    'fonts/JetBrainsMono-Regular.woff2', 'fonts/JetBrainsMono-Bold.woff2', 'fonts/OFL.txt',
    'boutme.wasm', 'fluid.wasm', 'LICENSE-blood', 'social-preview.png', ...images,
    'desktop.css', 'explorer.css', 'fluid.css', 'desktop.js', 'bitty.js',
    'explorer.js', 'performance.js', 'catalog.js', 'state.js', 'fluid.js'
  ]
  assert.deepEqual(files.sort(), expected.sort())
  for (const file of files) {
    const path = 'dist/'+file
    assert.ok(lstatSync(path).isFile())
    if (file !== 'boutme.wasm') {
      const source = file === 'social-preview.png' ? 'assets/'+file : 'web/'+file
      assert.ok(readFileSync(path).equals(readFileSync(source)), file)
    }
    assert.doesNotMatch(readFileSync(path,'latin1'), /api\.github\.com|\/home\/|\.git\/config|github_pat_/)
  }
})

test('public portfolio points to the live contact details without embedding an address', () => {
  const html = readFileSync('dist/index.html', 'utf8')
  assert.equal(html.includes('mailto:'), false)
  assert.match(html, /id="contact"[^]*?href="https:\/\/kevin-mok\.com\/resume"/)
})
