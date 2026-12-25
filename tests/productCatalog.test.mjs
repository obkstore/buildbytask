import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {tag} from '../lib/site.js'
import {getBuilderParts,getProducts} from '../lib/productCatalog.mjs'
import {paidLink} from '../lib/products.mjs'
import {getCatalog,getPublicCatalog} from '../lib/catalog.js'

const catalog=getCatalog()
const products=getProducts(catalog)
const read=name=>JSON.parse(readFileSync('content/data/'+name+'.json','utf8'))

test('only published desktop components can start a build',()=>{
  const all=getProducts(catalog,{includeExamples:true})
  const options=new Set(getBuilderParts(catalog).map(p=>p.id))
  const hardware=readFileSync('out/hardware/index.html','utf8').split('</main>')[0]
  const active=Boolean(tag)||catalog.parts.some(part=>paidLink(part.affiliateUrl))
  assert.deepEqual(all.map(p=>p.id),read('products').map(p=>p.id))
  assert.deepEqual(new Set(all.map(p=>p.id)),new Set(Object.keys(read('productSpecs'))))
  for(const p of products){
    const html=readFileSync('out/products/'+p.id+'/index.html','utf8').split('<script>')[0]
    assert.equal(html.includes('part='+p.id+'#customize'),p.desktopPart,p.id)
    assert.equal(options.has(p.id),p.desktopPart,p.id)
    assert.equal(hardware.includes('href="/products/'+p.id+'/"'),p.desktopPart,p.id)
    if(p.type==='Laptop') {
      assert.ok(!p.desktopPart && html.includes('href="/laptops/"'),p.id)
    }
    if(p.referenceOnly){
      assert.ok(!p.desktopPart && !p.searchUrl && !html.includes('Search Amazon'),p.id)
      assert.ok(html.includes('View benchmark results'),p.id)
    }
    if(p.searchUrl||p.affiliateUrl&&!p.referenceOnly){
      const notice=html.indexOf(active?'As an Amazon Associate':'Shopping links currently earn us no commission.')
      assert.ok(notice>=0&&notice<html.indexOf('rel="sponsored noopener"'),p.id)
    }
    assert.ok(Object.keys(p.specs).length>0&&p.use&&p.check,p.id)
    if(p.isSample)assert.match(html,/Illustrative selection/)
    if(p.source)assert.match(p.source,/^https:\/\//)
    if(p.kind==='Example'||p.kind==='Test configuration')assert.ok(!p.searchUrl)
    if(p.searchUrl){
      assert.equal(new URL(p.searchUrl).searchParams.get('k'),p.name)
      assert.ok(html.includes('Search Amazon')&&html.includes('sponsored noopener'))
    }
  }
})
test('shared product references link to one profile and configured links replace Amazon search',()=>{
  const p=catalog.parts.find(p=>p.id==='amd-ryzen-9-7950x3d')
  const copy=getPublicCatalog()
  copy.parts.find(item=>item.id===p.id).affiliateUrl='https://www.amazon.com/dp/TESTONLY01'
  const profile=getProducts(copy).find(item=>item.id===p.id)
  assert.equal(profile.searchUrl,null)
  assert.ok(profile.builds.length>1)
  for(const {id} of profile.builds){
    assert.ok(readFileSync('out/builds/'+id+'/index.html','utf8').includes('href="/products/'+p.id+'/"'))
  }
})
