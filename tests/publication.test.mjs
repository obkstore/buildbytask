import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {getPublicCatalog} from '../lib/catalog.js'
import {getProducts} from '../lib/productCatalog.mjs'
import {publicationIssues,published} from '../lib/publication.mjs'
import {paidLink,amazonUrl} from '../lib/products.mjs'

const read=f=>fs.readFileSync(f,'utf8')
const parts=JSON.parse(read('content/data/products.json'))
const details=JSON.parse(read('content/data/productSpecs.json'))
const held=parts.filter(p=>details[p.id].publication==='hold')

test('withheld products and private benchmark values stay out of HTML and client data',()=>{
  const ids=new Set(getPublicCatalog().parts.map(p=>p.id))
  const search=read('out/products/index.html')
  const sitemap=read('out/sitemap.xml')
  for(const p of held){
    assert.equal(ids.has(p.id),false,p.id)
    assert.equal(fs.existsSync('out/products/'+p.id+'/index.html'),false,p.id)
    assert.ok(!sitemap.includes('/products/'+p.id+'/')&&!search.includes('/products/'+p.id+'/'),p.id)
    assert.equal(p.affiliateUrl,null,p.id)
  }
  const locations=fs.readdirSync('out',{recursive:true}).filter(f=>/\.(html|txt|js)$/.test(f))
  const forbidden=/Amazon (?:rating|rank snapshot|reviews|bestseller)|popular Amazon|ParseShelf|fps_avg|build-[a-f0-9]{12}|replacing this sample|benchmark-source-limited|Median seconds|total_render_time|Observed in the Build by Task benchmark/i
  for(const file of locations){
    if(!fs.statSync('out/'+file).isFile())continue
    const violation=read('out/'+file).match(forbidden)
    assert.ok(!violation,file+' includes '+violation?.[0])
  }
  assert.ok(!fs.existsSync('out/gpu_benchmarks.csv'))
})

test('inconsistent OS, vague sources, retailer claims and placeholder data block publication',()=>{
  const part=parts.find(p=>p.name.includes('Duet 5'))
  const d=details[part.id]
  assert.deepEqual(publicationIssues(part,d),[])
  for(const specs of [{'Operating system':'Windows 11 Home'},{Storage:'TBD'},{'Amazon rating':'4.3/5'}]){
    assert.throws(()=>published(part,{...d,specs:{...d.specs,...specs}}))
  }
  for(const source of ['https://www.amazon.com/dp/TESTONLY01','https://www.asus.com/us/laptops/for-home/all-series/','http://example.org/model']){
    assert.throws(()=>published(part,{...d,source}))
  }
  for(const p of getProducts()){
    assert.deepEqual(publicationIssues(p,p),[],p.id)
    if(/Chromebook|Pixelbook/.test(p.name))assert.equal(p.specs['Operating system'],'ChromeOS')
    if(p.name.includes('MacBook Pro 14'))assert.match(p.specs.Display,/^14\./)
    if(p.name.includes('516 GE'))assert.equal(p.specs.Graphics,'Intel Iris Xe')
  }
})

test('Amazon link disclosure distinguishes plain, tagged and opaque short links',()=>{
  const plain='https://www.amazon.com/dp/TESTONLY01'
  assert.equal(paidLink(plain),false)
  assert.equal(paidLink(plain,'example-20'),true)
  assert.equal(paidLink(plain+'?tag=example-20'),true)
  assert.equal(paidLink('https://amzn.to/short'),true)
  assert.equal(paidLink('https://www.amazon.com/s?k=cpu'),false)
  assert.throws(()=>amazonUrl('https://www.amazon.com/redirect?to=example'))
  assert.throws(()=>amazonUrl(plain+'?tag=one&tag=two'))
})

test('render explorer uses the licensed archive and one row per device and backend',()=>{
  const report=JSON.parse(read('data/processed/blender-scores.json'))
  const index=JSON.parse(read('data/benchmark-sources.json'))
  assert.equal(index.find(s=>s.source==='gpu_benchmarks.csv').public,false)
  assert.equal(index.find(s=>s.public).license,report.license)
  const keys=new Set()
  for(const {deviceName,deviceType,sampleSize,score} of report.groups){
    assert.ok(sampleSize>=30 && Number.isFinite(score) && score>0)
    const key=deviceName+'|'+deviceType
    assert.ok(!keys.has(key))
    keys.add(key)
  }
  for(const route of ['benchmarks','compare']){
    const page=read('out/'+route+'/gpus/index.html')
    assert.ok(page.includes('Blender Open Data')&&page.includes('4.5.0')&&page.includes(report.url))
    assert.match(page,/samples per minute/)
    assert.doesNotMatch(page,/Avg FPS|Measured game results/)
  }
})

test('gaming explorer uses the public CC BY snapshot and keeps test conditions with FPS',()=>{
  const report=JSON.parse(read('data/processed/gaming-benchmarks.json'))
  const index=JSON.parse(read('data/benchmark-sources.json'))
  const source=index.find(s=>s.source==='Open GPU Benchmarks official.json')
  assert.equal(source.public,true)
  assert.equal(source.license,'CC BY 4.0')
  assert.equal(report.source.license,'CC BY 4.0')
  assert.ok(report.records.length>=200)
  for(const row of report.records){
    assert.ok(row.game&&row.gpu&&row.resolution&&row.preset)
    assert.ok(Number.isFinite(row.avgFps)&&row.avgFps>=0)
    assert.ok(row.testBench&&row.os)
  }
  const page=read('out/benchmarks/gpus/index.html')
  for(const text of ['FPS by game, GPU and test bench','Open GPU Benchmarks','CC BY 4.0','Cyberpunk 2077','Test conditions']) assert.ok(page.includes(text),text)
  assert.doesNotMatch(page,/gpu_benchmarks\.csv|build-[a-f0-9]{12}/i)
})

test('reader safety instructions are present before repair and firmware changes',()=>{
  for(const slug of ['assemble-a-desktop-pc','first-boot-hardware-checks','pc-troubleshooting']){
    const html=read('out/guides/'+slug+'/index.html')
    assert.match(html,/unplug the power cord/)
    assert.match(html,/Never open the power supply/)
  }
  for(const slug of ['bios-and-os-setup','planning-pc-upgrades']){
    const html=read('out/guides/'+slug+'/index.html')
    assert.ok(['BitLocker','recovery key','Back up','resume'].every(s=>html.includes(s)))
  }
})
