import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { getCatalog } from '../lib/catalog.js'
import { amazonUrl, indexProducts, markerPattern, shoppingMarker } from '../lib/products.mjs'

const raw=JSON.parse(fs.readFileSync('content/data/products.json','utf8'))
const link='https://www.amazon.com/dp/TESTONLY01'

test('one edit reaches shared custom builds, distinct test rigs and Markdown buttons',t=>{
  const products=structuredClone(raw)
  const cpu=products.find(p=>p.benchmarkNames?.includes('AMD Ryzen 9 7950X3D'))
  const gpu=products.find(p=>p.benchmarkNames?.includes('AMD Radeon RX 6600'))
  const psu=products.find(p=>p.id==='psu')
  for(const p of [cpu,gpu,psu])p.affiliateUrl=link
  cpu.name='Test retail name'
  cpu.shortSpec='Test spec'
  const original=fs.readFileSync
  t.mock.method(fs,'readFileSync',(file,...args)=>String(file).endsWith('products.json')?JSON.stringify(products):original(file,...args))
  const catalog=getCatalog()
  const partFor=(id,type)=>catalog.builds.find(b=>b.id===id).parts.map(key=>catalog.parts.find(p=>p.id===key)).find(p=>p.type===type)
  for(const id of ['study-build','first-build'])assert.equal(partFor(id,'PSU').affiliateUrl,link)
  for(const id of ['gaming-rx6600-reference','gaming-rtx4080-reference','creative-editing-reference']){
    const p=partFor(id,'CPU')
    assert.equal(p.name,'AMD Ryzen 9 7950X3D')
    assert.equal(p.productName,cpu.name)
    assert.equal(p.affiliateUrl,link)
    assert.equal(p.shortSpec,cpu.shortSpec)
  }
  assert.equal(partFor('gaming-rx6600-reference','GPU').affiliateUrl,link)
  assert.notEqual(partFor('gaming-rtx4070-reference','GPU').affiliateUrl,link)
  assert.equal(partFor('gaming-rx6600-reference','SSD').affiliateUrl,null)
  const index=indexProducts(products)
  const markers=['::amazon['+gpu.id+']','::amazon[Radeon RX 6600 8 GB](https://www.amazon.com/ignored)']
  for(const text of markers)assert.equal(shoppingMarker(index,markerPattern().exec(text)).href,link)
})

test('catalog rejects collisions and bad destinations, keeps existing tags and short links',()=>{
  const item=raw[0]
  assert.throws(()=>indexProducts([item,{...item}]),/Ambiguous/)
  assert.throws(()=>indexProducts([{...item,affiliateUrl:'https://amazon.com.example.org/item'}]),/Invalid Amazon/)
  assert.throws(()=>indexProducts([{...item,benchmarkNames:['same']},{...item,id:'another',name:'Other',legacyLabels:[],benchmarkNames:['same']}]),/Ambiguous/)
  assert.equal(amazonUrl(null,'example'),null)
  assert.equal(amazonUrl(link,'example'),link+'?tag=example')
  assert.equal(amazonUrl(link+'?tag=existing','example'),link+'?tag=existing')
  assert.equal(amazonUrl('https://amzn.to/example','example'),'https://amzn.to/example')
})
