import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {getCatalog} from '../lib/catalog.js'
import {loadGpuPerGameFps} from '../lib/gpuData.mjs'
import {packBenchmarks,unpackBenchmarks,changeFilter,explore} from '../lib/benchmarkHelpers.mjs'
import {categoryMembers,isStarter,planGroups,capacity,changePart,compatibilityWarnings} from '../lib/buildPlanner.mjs'

const data=loadGpuPerGameFps()
const restored=unpackBenchmarks(JSON.parse(JSON.stringify(packBenchmarks(data))))
assert.deepEqual(restored,data)
for(const {id} of data.builds){
  const selection=explore(restored,new URLSearchParams({build:id}))
  assert.ok(selection.rows.length>0&&selection.rows.every(r=>r.test_build.id===id))
}
const catalog=getCatalog()
const gaming=catalog.builds.find(b=>b.id==='gaming-rx6600-reference')
let params=new URLSearchParams({build:gaming.benchmarkBuildId})
for(const [key,value] of [['q','6600 PUBG'],['game','PUBG: BATTLEGROUNDS'],['resolution','1920x1080'],['preset','Ultra']]){
  params=changeFilter(restored,params,key,value)
  const {rows,build}=explore(restored,params)
  assert.equal(build,gaming.benchmarkBuildId)
  assert.ok(rows.length>0)
}
assert.ok(explore(restored,params).rows.every(r=>r.preset==='Ultra'&&r.resolution==='1920x1080'))
assert.equal(explore(restored,new URLSearchParams({q:'nonexistent-display-model'})).rows.length,0)
for(const category of catalog.categories){
  const builds=categoryMembers(catalog.builds,category.id)
  const groups=planGroups(builds)
  assert.ok(builds.length && builds.every(b=>!isStarter(b)))
  assert.ok(groups.every(g=>g.name!=='Build plans'||g.items.every(b=>!b.benchmarkBuildId)))
  assert.equal(groups.flatMap(g=>g.items).length,builds.length)
}
assert.equal(capacity({type:'RAM',name:'2 × 8 GB'}),16)
const cpu={id:'cpu',type:'CPU',name:'AM4'},board={type:'Motherboard',id:'board',name:'AM5 DDR5'}
assert.equal(compatibilityWarnings([cpu,board]).length,1)
const replaced=changePart([cpu,board],{id:'custom-cpu',type:'CPU',name:'AM5'})
assert.equal(replaced.length,2)
assert.deepEqual(compatibilityWarnings(replaced),[])
assert.equal(changePart([{type:'SSD',id:'a'}],{type:'SSD',id:'b'}).length,2)

const html=new Map()
for(const file of fs.readdirSync('out',{recursive:true}).filter(f=>f.endsWith('index.html'))){
  html.set('/'+file.replaceAll('\\','/').slice(0,-10),fs.readFileSync(path.join('out',file),'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,''))
}
const homeSection=html.get('/').match(/<section[^>]+id="starter-builds"[\s\S]*?<\/section>/)?.[0]
assert.ok(homeSection&&html.get('/beginner/').includes('href="/#starter-builds"'))
assert.deepEqual(catalog.builds.filter(isStarter).map(b=>b.id).sort(),['first-build','study-build'])
for(const id of ['study-build','first-build']){
  assert.ok(homeSection.includes('href="/builds/'+id+'/"'))
  assert.ok(html.get('/builds/'+id+'/').includes('href="/#starter-builds"'))
  assert.ok(html.get('/guides/'+id+'/').includes('href="/#starter-builds"'))
}
const finder=html.get('/builds/').match(/<section class="plan-finder"[\s\S]*?<\/section>/)?.[0]
assert.ok(finder&&finder.includes('href="/#starter-builds"')&&!/\/builds\/(?:study-build|first-build)\//.test(finder))
for(const [route,body] of html){
  for(const [,link] of body.matchAll(/href="([/#][^"]*)"/g)){
    const u=new URL(link.replace(/&(?:amp|#x26|#38);/gi,'&'),'https://local.invalid'+route)
    if(!html.has(u.pathname)&&!u.pathname.endsWith('/'))continue
    assert.ok(html.has(u.pathname),route+' -> '+link)
    if(u.hash)assert.ok(html.get(u.pathname).includes('id="'+u.hash.slice(1)+'"'),route+' -> '+link)
  }
}
for(const slug of ['cs2-frame-lows','rx6600-pubg','cyberpunk-rt']){
  const body=html.get('/guides/'+slug+'/')
  assert.ok(body.includes('Run your own test') && body.includes('Interpret the result'))
  assert.doesNotMatch(body,/Benchmark example|Published measurements|fps_avg|build-[a-f0-9]{12}/)
}
console.log('PASS: archived measurement fields, test systems, filters, public plans, parts, testing guides and internal page links.')
