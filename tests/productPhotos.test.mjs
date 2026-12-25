import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {getCatalog} from '../lib/catalog.js'
import {getBuilderParts,getProducts} from '../lib/productCatalog.mjs'

const photos=JSON.parse(readFileSync('content/data/productPhotos.json','utf8'))
const read=route=>readFileSync('out/'+route+'/index.html','utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'')
const products=getProducts()
const credits=read('photo-credits')

test('exported product photos all have an owner, source and linked terms',()=>{
  assert.deepEqual(readdirSync('out/images/products').sort(),Object.values(photos).map(p=>p.image.split('/').pop()).sort())
  for(const [id,p] of Object.entries(photos)){
    const product=products.find(item=>item.id===id)
    assert.equal(product.image,p.image)
    assert.ok(p.author&&p.title&&p.label&&p.license)
    assert.match(p.source,/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
    assert.match(p.terms,/^https:\/\/(creativecommons\.org|artlibre\.org)\//)
    for(const link of [p.source,p.terms,p.video].filter(Boolean))assert.ok(credits.includes(link))
    assert.ok(credits.includes(p.author))
    assert.ok(read('products/'+id).includes('/photo-credits/#'+id))
    assert.ok(read('products').includes(p.image))
    assert.ok(read('products/'+id).includes(p.image))
    assert.ok(readFileSync('public'+p.image).equals(readFileSync('out'+p.image)))
  }
})

test('builder retains desktop parts and uses the same photos and specifications',()=>{
  const catalog=getCatalog()
  const parts=getBuilderParts(catalog)
  assert.deepEqual(parts.map(p=>p.id),products.filter(p=>p.desktopPart).map(p=>p.id))
  for(const p of products){
    const part=parts.find(option=>option.id===p.id)
    if(!p.desktopPart){assert.equal(part,undefined);continue}
    assert.equal(part.image,p.image)
    assert.deepEqual(part.specs,p.specs)
  }
  for(const route of ['builds',...catalog.builds.map(b=>'builds/'+b.id)]){
    const html=read(route)
    assert.ok(html.includes('id="customize"')&&html.includes('class="worktable"'),route)
  }
})
