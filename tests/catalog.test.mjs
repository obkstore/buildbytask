import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { getCatalog } from '../lib/catalog.js'
import { performanceState, resolutions, verifiedApp } from '../lib/performance.js'

const data = getCatalog()
test('original build names and explanations are copied exactly', () => {
  for (const id of ['study-build', 'first-build']) {
    const original = matter(fs.readFileSync('content/' + id + '.md', 'utf8'))
    const build = data.builds.find(item => item.id === id)
    assert.equal(build.name, original.data.title)
    assert.equal(build.explanation, original.content)
  }
})

test('catalog IDs and references resolve and only Gaming enables FPS', () => {
  for (const name of ['categories','builds','parts','games','apps']) {
    const ids = data[name].map(item => item.id)
    assert.equal(new Set(ids).size, ids.length, name + ' IDs must be unique')
    for (const item of data[name]) {
      if (name==='parts' && item.benchmarkBuildId) {
        assert.ok(item.id.startsWith(item.benchmarkBuildId+'-'))
        assert.match(item.id.slice(item.benchmarkBuildId.length+1),/^(cpu|gpu_card|motherboard|ram|storage|power_supply|case|cpu_cooler)$/)
      } else assert.match(item.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    }
  }
  const has = (collection, id) => data[collection].some(item => item.id === id)
  for (const category of data.categories) assert.equal(category.showsFps, category.id === 'gaming')
  for (const build of data.builds) {
    assert.ok(build.categoryIds.every(id => has('categories', id)))
    assert.ok(build.parts.every(id => has('parts', id)))
  }
  for (const app of data.apps) {
    assert.ok(has('categories', app.categoryId))
    assert.equal(data.categories.find(category => category.id === app.categoryId).showsFps, false)
  }
  for (const item of data.suitability) {
    assert.ok(has('builds', item.buildId) && has('apps', item.appId))
    assert.ok(['recommended','minimum','not-suitable'].includes(item.level))
  }
  const keys = data.performance.map(item => [item.buildId,item.gameId,item.resolution].join('/'))
  assert.equal(new Set(keys).size, keys.length)
  for (const item of data.performance) {
    assert.ok(has('builds', item.buildId) && has('games', item.gameId))
    assert.ok(resolutions.includes(item.resolution))
    assert.ok(data.builds.find(build=>build.id===item.buildId).categoryIds.includes('gaming'))
  }
  for (const item of data.upgrades) {
    assert.ok(has('builds', item.fromBuildId) && has('builds', item.toBuildId))
    const from = data.builds.find(build=>build.id===item.fromBuildId)
    const to = data.builds.find(build=>build.id===item.toBuildId)
    assert.ok(data.config.budgetTiers.indexOf(to.budgetTier) > data.config.budgetTiers.indexOf(from.budgetTier))
  }
})

test('parts use local images, mapped links and clearly identified sample states', () => {
  assert.equal(typeof data.config.DEMO_MODE,'boolean')
  for (const part of data.parts) {
    assert.equal(typeof part.isSample,'boolean')
    if (part.benchmarkBuildId&&!part.productId) assert.equal(part.affiliateUrl,null)
    if (part.affiliateUrl) assert.match(part.affiliateUrl,/^https:\/\/(?:www\.amazon\.com|amazon\.com|amzn\.to)\//)
    assert.ok(fs.existsSync(path.join('public', part.image)))
  }
  for (const game of data.games) assert.ok(fs.existsSync(path.join('public', game.image)))
  for (const record of data.performance) {
    assert.equal(record.fps, null)
    assert.equal(performanceState(record).label, 'Data coming soon')
  }
})

test('sample numbers are labelled and cannot be treated as verified measurements', () => {
  for (const [fps,label] of [[0,'Not recommended'],[59,'Not recommended'],[60,'Smooth 60+'],[99,'Smooth 60+'],[100,'High refresh 100+']]) {
    const state = performanceState({fps,status:'placeholder'})
    assert.equal(state.label,label)
    assert.equal(state.isSample,true)
    assert.equal(state.verified,false)
  }
})

test('verified FPS requires complete evidence and real reference data', () => {
  const record = {fps:105,status:'verified',source:'Example measured result',sourceUrl:'https://example.com/result',lastVerified:'2026-12-10'}
  assert.equal(performanceState(record).verified,true)
  for (const field of ['source','sourceUrl','lastVerified']) {
    assert.equal(performanceState({...record,[field]:null}).fps,null)
  }
  assert.equal(performanceState({...record,lastVerified:'2026-02-30'}).fps,null)
  assert.equal(performanceState({...record,sourceUrl:'javascript:alert(1)'}).fps,null)
  assert.equal(performanceState(record,true).fps,null)
  for (const fps of [null,-1,NaN,Infinity,'105']) assert.equal(performanceState({...record,fps}).fps,null)
})

test('application recommendations need verified requirements and assessment', () => {
  const app = {status:'verified',minRequirements:'Confirmed minimum',recommendedRequirements:'Confirmed recommendation',sourceUrl:'https://example.com/requirements',lastVerified:'2026-12-10'}
  assert.equal(verifiedApp(app,{status:'verified'}),true)
  assert.equal(verifiedApp(app,{status:'placeholder'}),false)
  assert.equal(verifiedApp({...app,minRequirements:null},{status:'verified'}),false)
  assert.equal(verifiedApp({...app,lastVerified:null},{status:'verified'}),false)
})
