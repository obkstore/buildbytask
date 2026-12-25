import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import matter from 'gray-matter'

const guidePath='content/choosing-pc-parts.md'
const recordsPath='data/guide-sources/choosing-pc-parts.json'

test('choosing-pc-parts uses original text and contains no disallowed source references',()=>{
  const {data,content}=matter(fs.readFileSync(guidePath,'utf8'))
  assert.equal(data.title,'Choosing PC Parts for Your Workload')
  assert.match(data.image,/^\/images\/generated\/[a-z-]+\.webp$/)
  assert.equal(data.genericNextStep,true)
  for(const blocked of ['Stack Overflow','Steam dataset','Wikibooks','BuildCores','iFixit','Haffner','CC BY','CC BY-SA','ODbL']) {
    assert.equal(content.includes(blocked),false,blocked+' must not appear in the guide')
  }
  for(const forbidden of ['::amazon[','$','GHz','approved source','copied rows','Blender Open Data archive was not used','missing file']) {
    assert.equal(content.includes(forbidden),false,forbidden+' must not be used without approved data')
  }
  assert.match(content,/ENERGY STAR Certified Computers V9\.0/)
  assert.match(content,/Continue with the \[PC compatibility checklist\]/)
})

test('source record keeps the guide within the approved reuse policy',()=>{
  const records=JSON.parse(fs.readFileSync(recordsPath,'utf8'))
  assert.equal(records.guideId,'choosing-pc-parts')
  assert.equal(records.approvedSources.length,2)
  assert.equal(records.approvedSources[0].id,'energystar_computers_v9')
  assert.equal(records.approvedSources[0].usedInGuide,true)
  assert.match(records.approvedSources[0].licenseStatement,/public domain/i)
  assert.equal(records.approvedSources.find(s=>s.id==='blender_open_data_snapshot').usedInGuide,false)
  assert.equal(records.blockedSources.find(s=>s.id==='blender_open_data').resolved,true)
  assert.ok(records.excludedProjectData.length>0)
  for(const link of records.verificationOnly) assert.match(link.url,/^https:\/\//)
})

test('built guide shows the Amazon disclosure before any affiliate destination',()=>{
  const html=fs.readFileSync('out/guides/choosing-pc-parts/index.html','utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'')
  const disclosure=html.indexOf('aria-label="Shopping disclosure"')
  assert.ok(disclosure>=0)
  const affiliate=html.search(/amazon\.com|amzn\.to/)
  assert.ok(affiliate<0 || disclosure<affiliate)
  assert.equal(html.includes('/builds/first-build/'),false)
})
