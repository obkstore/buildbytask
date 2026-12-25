import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const read = file => fs.readFileSync(file, 'utf8')

test('Phase 3 performance and hosting assets are present without enabling analytics locally', () => {
  const generated = fs.readdirSync('public/images/generated')
  assert.ok(generated.length > 0)
  assert.equal(generated.some(name => name.endsWith('.png')), false)
  assert.ok(generated.every(name => name.endsWith('.webp')))
  const bytes = generated.reduce((sum, name) => sum + fs.statSync(path.join('public/images/generated', name)).size, 0)
  assert.ok(bytes < 600_000, `generated illustrations total ${bytes} bytes`)

  const home = read('out/index.html')
  assert.match(home, /rel="manifest" href="\/manifest\.webmanifest"/)
  assert.match(home, /name="theme-color" content="#f3f6f5"/)
  assert.doesNotMatch(home, /static\.cloudflareinsights\.com\/beacon\.min\.js/)
  assert.match(read('out/manifest.webmanifest'), /Build by Task/)
  assert.match(read('public/_headers'), /X-Content-Type-Options: nosniff/)
  assert.match(read('public/_headers'), /immutable/)
})
