import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {getProducts} from '../lib/productCatalog.mjs'
import {searchProducts} from '../lib/productSearch.mjs'

const products=getProducts()
const main=path=>readFileSync('out/'+path+'index.html','utf8').match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1]

test('homepage submits to one results list for both laptops and hardware',()=>{
  const home=main('')
  assert.match(home,/<form[^>]*action="\/products\/"[^>]*>[\s\S]*?name="q"/)
  const results=main('products/')
  assert.equal(results.match(/class="shelf-grid"/g)?.length,1)
  assert.equal(results.match(/aria-label="Search products"/g)?.length,1)
  for (const type of ['Laptop','CPU']) {
    const product=products.find(p=>p.type===type && p.kind!=='Example')
    assert.ok(results.includes('href="/products/'+product.id+'/"'))
  }
})

test('specific laptop and hardware searches put the requested model first',()=>{
  for (const p of products.filter(p=>p.kind!=='Example')) {
    assert.equal(searchProducts(products,p.name)[0]?.id,p.id,p.name)
  }
  assert.match(searchProducts(products,'  asus  ROG zephyrus g14 ')[0].name,/Zephyrus G14/)
  assert.equal(searchProducts(products,'MSI PRO B650MA WIFI')[0].type,'Motherboard')
  assert.deepEqual(searchProducts(products,'missing-model-123xyz'),[])
})

test('a shared GPU search can surface both categories and prioritize complete laptops when requested',()=>{
  const matches=searchProducts(products,'RTX4070')
  assert.equal(matches[0].type,'GPU')
  assert.ok(matches.some(p=>p.type==='Laptop'))
  assert.equal(searchProducts(products,'RTX 4070 laptop')[0].type,'Laptop')
  assert.equal(searchProducts(products,'Nvidia GeForce RTX 4070 Laptop GPU')[0].type,'Laptop')
})
