import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {getProducts} from '../lib/productCatalog.mjs'
import {missingProductFields, specificationStatus, unavailableProductFields, unavailableRequiredFields} from '../lib/productSpecifications.mjs'

test('every catalog product has the required category fields',()=>{
  for (const product of getProducts()) {
    assert.deepEqual(missingProductFields(product, product), [], product.id)
    assert.notEqual(specificationStatus(product, product), 'incomplete', product.id)
  }
})

test('all 200 laptop records are retained and only sourced configurations are public',()=>{
  const laptops=getProducts().filter(product => product.type === 'Laptop')
  const all=JSON.parse(readFileSync('content/data/products.json')).filter(p=>p.type==='Laptop')
  const specs=JSON.parse(readFileSync('content/data/productSpecs.json'))
  assert.ok(all.length>=200)
  assert.deepEqual(laptops.map(x=>x.id),all.filter(x=>specs[x.id].publication!=='hold').map(x=>x.id))
  assert.ok(laptops.every(x=>x.kind==='Configuration'&&x.source.startsWith('https://')))
  assert.ok(laptops.some(product => product.image === '/images/generated/laptop-business.webp'))
  assert.ok(laptops.some(product => product.image === '/images/generated/laptop-gaming.webp'))
})

test('researched benchmark categories contain no unavailable required fields',()=>{
  for (const product of getProducts().filter(item => ['GPU','CPU','PSU','Motherboard'].includes(item.type))) {
    assert.deepEqual(unavailableRequiredFields(product, product), [], product.id)
  }
})

test('a normal product with missing compatibility data is rejected',()=>{
  const product={id:'test-gpu',type:'GPU',name:'Test GPU'}
  const detail={kind:'Model',specs:{Memory:'8 GB'}}
  assert.deepEqual(missingProductFields(product,detail,{allowSourceLimited:false}),[
    'Memory bus','Graphics power or Typical board power or TGP','Suggested system PSU'
  ])
})

test('a normal product cannot satisfy a required field with an unavailable value',()=>{
  const product={id:'test-psu',type:'PSU',name:'Test PSU'}
  const detail={kind:'Model',specs:{Output:'Not reported by source',Efficiency:'80 PLUS Gold',Format:'ATX'}}
  assert.deepEqual(unavailableProductFields(product,detail),['Output'])
})
