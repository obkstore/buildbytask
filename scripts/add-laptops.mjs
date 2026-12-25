import fs from 'node:fs'
import { indexProducts } from '../lib/products.mjs'
import { published } from '../lib/publication.mjs'

// JSON array of {product, detail}. No enrichment, inferred OS, or retailer data.
const productsPath='content/data/products.json'
const specsPath='content/data/productSpecs.json'
const products=JSON.parse(fs.readFileSync(productsPath))
const specs=JSON.parse(fs.readFileSync(specsPath))
const file=process.argv[2]
if (!file) {
  console.log('Pass a JSON array of {product, detail} pairs to import reviewed laptop configurations.')
  const laptops=products.filter(p=>p.type==='Laptop')
  const live=laptops.filter(p=>published(p,specs[p.id]))
  console.log(live.length+' published, '+(laptops.length-live.length)+' held for review.')
} else {
  const rows=JSON.parse(fs.readFileSync(file))
  if(!Array.isArray(rows)||!rows.length) throw Error('Expected a nonempty list')
  const seen=new Set()
  for (const {product,detail} of rows) {
    if (product?.type!=='Laptop'||detail?.kind!=='Configuration'||!published(product,detail)) throw Error('Expected a reviewed laptop configuration')
    if (seen.has(product.id)) throw Error('Duplicate ID '+product.id)
    seen.add(product.id)
    const index=products.findIndex(p=>p.id===product.id)
    if (index<0) products.push(product)
    else {
      const previous=products[index]
      if (previous.type!=='Laptop'||previous.affiliateUrl!==product.affiliateUrl ||
          previous.affiliateUrl && previous.name!==product.name) throw Error('Check existing listing before editing '+product.id)
      products[index]=product
    }
    specs[product.id]=detail
  }
  indexProducts(products)
  if (!process.argv.includes('--dry-run')) {
    const previous=fs.readFileSync(specsPath)
    fs.writeFileSync(specsPath,JSON.stringify(specs,null,2)+'\n')
    try { fs.writeFileSync(productsPath,JSON.stringify(products,null,2)+'\n') }
    catch(error) { fs.writeFileSync(specsPath,previous); throw error }
  }
  console.log('Validated '+rows.length+' configurations. '+(process.argv.includes('--dry-run')?'No files changed.':'Run npm run check before publishing.'))
}
