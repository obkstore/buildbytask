import {createHash} from 'node:crypto'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import matter from 'gray-matter'

const expected = [
  'choosing-pc-parts',
  'pc-compatibility-checklist',
  'assemble-a-desktop-pc',
  'first-boot-hardware-checks',
  'bios-and-os-setup',
  'pc-troubleshooting',
  'planning-pc-upgrades',
  'gaming-pc-guide',
  'programming-development-pc',
  'engineering-pc-guide',
  'creative-workstation-guide',
  'student-pc-guide'
]

test('all approved guides have separate source records and reader-safe wording', () => {
  for (const slug of expected) {
    const { data, content } = matter(fs.readFileSync(`content/${slug}.md`, 'utf8'))
    assert.equal(data.genericNextStep, true, slug)
    assert.ok(data.title && data.description && /^\/images\/generated\/[a-z-]+\.webp$/.test(data.image), slug)
    const source = JSON.parse(fs.readFileSync(`data/guide-sources/${slug}.json`, 'utf8'))
    assert.equal(source.guideId, slug)
    assert.equal(source.status, 'complete')
    for (const phrase of ['approved source', 'copied rows', 'license check', 'missing file', 'source record']) {
      assert.equal(content.toLowerCase().includes(phrase), false, `${slug} contains internal phrase ${phrase}`)
    }
    assert.ok((content.match(/\/guides\//g) || []).length >= 2, `${slug} needs related guide links`)
  }
})

test('Blender guides use one version and show the sample threshold', () => {
  for (const slug of ['engineering-pc-guide', 'creative-workstation-guide']) {
    const content = matter(fs.readFileSync(`content/${slug}.md`, 'utf8')).content
    assert.match(content, /Blender 4\.5\.0/)
    assert.match(content, /Sample size/)
    assert.match(content, /at least 30 submissions/)
    const source = JSON.parse(fs.readFileSync(`data/guide-sources/${slug}.json`, 'utf8'))
    assert.equal(source.dataUsed[0].archiveSha256, '008AD369A1310C49F2D3E9E324D059D9596878A258D7168F644B2C55C6F294D6')
    const info=source.dataUsed[0]
    const data=fs.readFileSync(info.processedFile)
    assert.equal(info.processedSha256,createHash('sha256').update(data).digest('hex').toUpperCase())
    const report=JSON.parse(data)
    assert.equal(report.archiveSha256.toUpperCase(),info.archiveSha256)
    assert.equal(report.license,'CC0-1.0')
    assert.deepEqual(report.scenes,['classroom','junkshop','monster'])
    assert.equal(report.blenderVersion,'4.5.0')
    assert.match(content,/Median samples\/min/)
    assert.doesNotMatch(content,/Median seconds|total render time/i)
    const rows=content.split('\n').filter(line=>/^\| .* \| [A-Z0-9]+ \| \d+ \|/.test(line))
    assert.ok(rows.length>=8)
    for (const row of rows) {
      const [,deviceName,deviceType,count,score]=row.split('|').map(v=>v.trim())
      assert.deepEqual(report.groups.find(g=>g.deviceName===deviceName&&g.deviceType===deviceType),
        {deviceName,deviceType,sampleSize:Number(count),score:Number(score)})
    }
  }
})

test('student guide labels ENERGY STAR values as whole-computer figures', () => {
  const content = matter(fs.readFileSync('content/student-pc-guide.md', 'utf8')).content
  assert.match(content, /whole-computer configurations/)
  assert.match(content, /TEC of Model \(kWh\)/)
  assert.match(content, /ASUS NUC16GDK/)
  const source = JSON.parse(fs.readFileSync('data/guide-sources/student-pc-guide.json', 'utf8'))
  assert.equal(source.dataUsed[0].sha256, '1C52EFCC2E1F1E02A33F581CF254EBA1E5170E245571C5A7FEB7E60C647EAD92')
})

