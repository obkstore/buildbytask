import assert from 'node:assert/strict'
import fs from 'node:fs'
import crypto from 'node:crypto'
import {mock} from 'node:test'
import {getGamingPreviews} from '../lib/referenceBuilds.mjs'
import {getCatalog as makeCatalog} from '../lib/catalog.js'
import {loadGpuPerGameFps} from '../lib/gpuData.mjs'
const hash=()=>crypto.createHash('sha256').update(fs.readFileSync('gpu_benchmarks.csv')).digest('hex')
const before=hash()
const catalog=makeCatalog()
const data=loadGpuPerGameFps()
const refs=catalog.builds.filter(b=>b.benchmarkBuildId)
assert.equal(refs.length,8)
assert.equal(new Set(catalog.builds.map(b=>b.id)).size,catalog.builds.length)
assert.equal(new Set(catalog.parts.map(p=>p.id)).size,catalog.parts.length)
for(const category of catalog.categories){
  const members=refs.filter(b=>b.categoryIds.includes(category.id))
  assert.ok(members.length,category.id+' has no reference builds')
  const html=fs.readFileSync('out/category/'+category.slug+'/index.html','utf8')
  for(const b of members)assert.ok(html.includes('/builds/'+b.id+'/'),b.id+' missing category link')
  const previews=getGamingPreviews(catalog,category)
  if(!category.showsFps){assert.deepEqual(previews,{});assert.ok(!html.includes('Measured game results'));continue}
  for(const b of members){
    const p=previews[b.id]
    const expected=data.results.filter(r=>r.build_id===b.benchmarkBuildId&&r.gpu_id===b.benchmarkGpuId)
    assert.ok(expected.length>0)
    assert.deepEqual(p.results,expected)
    assert.ok(!html.includes('Measured game results')&&!html.includes(b.benchmarkBuildId))
    for(const r of p.results){assert.equal(r.build_id,b.benchmarkBuildId);assert.equal(r.gpu_id,b.benchmarkGpuId);assert.equal(r.fps_avg,data.results.find(x=>x.id===r.id).fps_avg)}
  }
}
for(const b of refs){
  const html=fs.readFileSync('out/builds/'+b.id+'/index.html','utf8')
  const source=data.results.find(r=>r.build_id===b.benchmarkBuildId&&r.gpu_id===b.benchmarkGpuId).test_build
  assert.ok(!html.includes(b.benchmarkBuildId))
  assert.ok(html.includes('illustrative parts plan')&&!html.includes('Benchmark reference configuration'))
  for(const id of b.parts){
    const p=catalog.parts.find(p=>p.id===id)
    assert.ok(p)
    assert.equal(p.benchmarkBuildId,b.benchmarkBuildId)
    assert.ok(Object.values(source).includes(p.name))
    const product=catalog.parts.find(item=>item.id===p.productId)
    assert.equal(p.affiliateUrl,product?.affiliateUrl??null)
  }
  assert.ok(!html.includes('Not reported in the source'))
  if(!b.categoryIds.includes('gaming'))assert.ok(!html.includes('Measured game results'))
  const sitemap=fs.readFileSync('out/sitemap.xml','utf8')
  if(sitemap.includes('<loc>'))assert.ok(sitemap.includes('/builds/'+b.id+'/'))
}
// Feed the real parser a new game without writing to the source CSV.
const gaming=catalog.categories.find(c=>c.showsFps)
const baseline=getGamingPreviews(catalog,gaming)
const target=refs.find(b=>b.categoryIds.includes(gaming.id))
const csv=fs.readFileSync('gpu_benchmarks.csv','utf8')
const [header,...lines]=csv.trimEnd().split(/\r?\n/)
const original=lines.find(line=>line.includes(','+target.benchmarkBuildId+','+target.benchmarkGpuId+','))
const extra=original.replace(/^(?:"(?:[^"]|"")*"|[^,]*),/,'Test-only game,')
const otherGpu=extra.replace(target.benchmarkGpuId,'Test-only GPU')
const otherRig=extra.replace(target.benchmarkBuildId,'test-only-rig')
const readFile=fs.readFileSync
const spy=mock.method(fs,'readFileSync',(file,...args)=>String(file).endsWith('gpu_benchmarks.csv')
  ? [header,otherGpu,otherRig,...lines,extra].join('\n') : readFile(file,...args))
try {
  const updated=makeCatalog()
  const all=getGamingPreviews(updated,gaming)
  const single=getGamingPreviews(updated,gaming,target.id)
  assert.deepEqual(Object.keys(single),[target.id])
  assert.deepEqual(single[target.id],all[target.id])
  for(const [id,p] of Object.entries(all)){
    assert.equal(p.results.length,baseline[id].results.length+Number(id===target.id))
  }
  const added=single[target.id].results.filter(r=>r.game==='Test-only game')
  assert.equal(added.length,1)
  assert.equal(added[0].gpu_id,target.benchmarkGpuId)
  assert.equal(added[0].test_build.id,target.benchmarkBuildId)
} finally {spy.mock.restore()}
assert.equal(hash(),before)
console.log('PASS: all matching results, new CSV game, wrong GPU/rig excluded, isolated detail page, unchanged CSV during test.')

