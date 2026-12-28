import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { projects, collection } from '../web/catalog.js'

const plain = process.argv.includes('--plain')
const all = [collection, ...projects]
for (const project of all) {
  const { repo, image, slug } = project
  try {
    const metadata = JSON.parse(execFileSync('gh', ['api', 'repos/' + repo], {
      encoding: 'utf8', timeout: 15000, stdio: ['ignore', 'pipe', 'pipe']
    }))
    if (metadata.full_name !== repo || metadata.private !== false || metadata.visibility !== 'public' || metadata.fork !== false)
      throw Error('Expected a public, non-fork repository at the reviewed path')
    if (image) {
      const response = await fetch(`https://raw.githubusercontent.com/${repo}/${metadata.default_branch}/${image}`, {
        signal: AbortSignal.timeout(15000)
      })
      const local = readFileSync(new URL('../web/projects/' + slug + '.' + image.split('.').pop(), import.meta.url))
      if (!response.ok || !local.equals(Buffer.from(await response.arrayBuffer())))
        throw Error('Review screenshot against upstream')
    }
    console.log(plain ? 'PASS' : '✓ PASS', repo)
  } catch (error) {
    console.error(plain ? 'FAIL' : '✗ FAIL', repo, error.status ? 'Check gh access and repository visibility' : error.message)
    process.exitCode = 1
  }
}
