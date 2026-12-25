import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

test('all editorial image replacements are local originals', () => {
  const audit = JSON.parse(fs.readFileSync('data/guide-sources/image-audit.json', 'utf8'))
  assert.deepEqual(audit.unlicensedExternalOrUnrecorded, [])
  for (const file of audit.replacedWithLocalOriginals) {
    assert.ok(fs.existsSync(file), file)
    assert.match(fs.readFileSync(file, 'utf8'), /<svg\b/)
  }
  for (const oldFile of ['public/images/hero.webp', 'public/images/monitor.webp', 'public/images/ram.webp', 'public/images/ssd.webp', 'public/images/workbench.webp']) {
    assert.equal(fs.existsSync(oldFile), false, oldFile)
  }
})

