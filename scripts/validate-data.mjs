import { published } from '../lib/publication.mjs'
import { loadGpuPerGameFps } from '../lib/gpuData.mjs'
import { getCatalog } from '../lib/catalog.js'
import { indexProducts, markerPattern, shoppingMarker } from '../lib/products.mjs'
import { missingProductFields, isSourceLimited, fieldIsUnavailable, unavailableProductFields, unavailableRequiredFields } from '../lib/productSpecifications.mjs'
import fs from 'node:fs'
const data=loadGpuPerGameFps()
console.log('Validated '+data.results.length+' results, '+data.gpus.length+' GPUs and '+data.builds.length+' test builds.')
const {parts,builds}=getCatalog()
const products=indexProducts(parts.filter(p=>!p.benchmarkBuildId))
const productDetails=JSON.parse(fs.readFileSync('src/generated/productSpecs.json','utf8'))
let sourceLimited=0, live=0, held=0
for (const product of products.byId.values()) {
  const detail=productDetails[product.id]
  if (!detail) throw Error('Missing product specification record: '+product.id)
  if(published(product,detail)) live++
  else if(detail.publication==='hold') {
    held++
    if(product.affiliateUrl)throw Error('Shopping link on held product '+product.id)
  }
  const missing=missingProductFields(product,detail,{allowSourceLimited:false})
  if (missing.length) throw Error(`Incomplete ${product.type} specifications for ${product.id}: ${missing.join(', ')}`)
  const unavailableFields=unavailableProductFields(product,detail)
  if (unavailableFields.length) throw Error(`Unavailable ${product.type} specifications for ${product.id}: ${unavailableFields.join(', ')}`)
  if (isSourceLimited(detail) && ['GPU', 'CPU', 'PSU', 'Motherboard'].includes(product.type)) {
    const researchGaps=unavailableRequiredFields(product,detail)
    if (researchGaps.length) throw Error(`Research required for ${product.type} ${product.id}: ${researchGaps.join(', ')}`)
  }
  if (isSourceLimited(detail)) {
    sourceLimited++
    for (const [key,value] of Object.entries(detail.specs||{})) {
      if (fieldIsUnavailable(value) && detail.kind!=='Benchmark reference') throw Error(`Unavailable specification on non-benchmark product ${product.id}: ${key}`)
    }
  }
}
console.log(`Validated specification fields for ${products.byId.size} products (${sourceLimited} benchmark-source-limited records).`)
console.log({live,held,examples:products.byId.size-live-held})
const guides=fs.readdirSync('content').filter(f=>f.endsWith('.md')).map(f=>fs.readFileSync('content/'+f,'utf8'))
const labels=new Set()
for(const body of [...guides,...builds.map(b=>b.explanation)]){
  for(const match of body.matchAll(markerPattern())){
    shoppingMarker(products,match)
    if(match[0].includes('](')&&!products.byLabel.has(match[1]))throw Error('Unmapped guide label: '+match[1])
    labels.add(match[1])
  }
}
const generatedQuality = JSON.parse(fs.readFileSync('src/generated/data-quality.json','utf8'))
const sourceRows = generatedQuality.gamingCsv.totalRows
if (sourceRows !== generatedQuality.gamingCsv.acceptedRows + generatedQuality.gamingCsv.rejectedRows) throw Error('Gaming source row accounting does not balance')
if (sourceRows !== JSON.parse(fs.readFileSync('src/generated/pc-game-fps-games.json','utf8')).length) throw Error('Gaming source row count does not match generated catalog')
console.log('Validated '+products.byId.size+' products, '+labels.size+' shopping labels and '+parts.filter(p=>p.productId).length+' benchmark part matches.')
console.log(`Validated complete gaming source catalog: ${sourceRows} rows read, ${generatedQuality.gamingCsv.acceptedRows} accepted, ${generatedQuality.gamingCsv.rejectedRows} rejected.`)

