import { published } from './publication.mjs'
import { publicPlan } from './publicPlans.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { addReferenceParts } from './referenceBuilds.mjs'
import { connectProducts } from './products.mjs'

const directory = path.join(process.cwd(), 'src/generated')
function read(name) {
  return JSON.parse(fs.readFileSync(path.join(directory, name + '.json'), 'utf8'))
}
function readCatalogProducts() { return JSON.parse(fs.readFileSync(path.join(directory, 'catalog-index.json'), 'utf8')) }
function readLegacyProducts() { return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content/data/products.json'), 'utf8')) }
export function getCatalog() {
  const products=[...readLegacyProducts(), ...readCatalogProducts().filter(product => product.catalogSource)]
  const catalog=Object.fromEntries(['config', 'categories', 'builds', 'games', 'performance', 'apps', 'suitability', 'upgrades', 'buildAdvice'].map(name => [name, read(name)]))
  catalog.parts=[...products]
  return connectProducts(addReferenceParts(catalog),products)
}
export function buildSummary(build) {
  return build.explanation.trim().split(/\r?\n\s*\r?\n/)[0]
}


/** Public pages never serialize raw rigs, pending records or draft performance data. */
export function getPublicCatalog() {
  const details=read('productSpecs')
  const builds=read('builds').map(publicPlan)
  const needed=new Set(builds.flatMap(b=>b.parts))
  const parts=readCatalogProducts().filter(p=>published(p,details[p.id]) || (details[p.id].kind==='Example' && needed.has(p.id)))
    .map(({id,name,type,shortSpec,isSample,image,imageKind,affiliateUrl,asin,catalogSource})=>({
      id,name,type,shortSpec,isSample,image,imageKind,catalogSource,asin,affiliateUrl:isSample && details[id].kind==='Example'?null:affiliateUrl,
      links: affiliateUrl && !(isSample && details[id].kind==='Example') ? [{retailer:'amazon', url:affiliateUrl}] : []
    }))
  parts.push({id:'lab-memory',type:'RAM',name:'48 GB DDR5 kit (2 × 24 GB)',shortSpec:'Choose a matched kit on the board support list.',isSample:true,image:'/images/generated/ram.webp',imageKind:'generated-category',affiliateUrl:null})
  for (const id of needed) if (!parts.some(p=>p.id===id)) throw Error('Unpublished plan component '+id)
  // Client components only need the published fields, including for collapsed panels.
  const buildAdvice=read('buildAdvice')
  for (const entry of Object.values(buildAdvice.builds)) {
    if(entry.reviewer==='Reviewer') delete entry.reviewer
    for(const [key,info] of Object.entries(entry.categories)) {
      if(info.status!=='verified') {
        const {appId,spend,save}=info
        entry.categories[key]={appId,spend,save}
      }
    }
  }
  return {
    config:{DEMO_MODE:false},categories:read('categories'),builds,parts,
    apps:read('apps').map(app=>app.status==='verified'?app:(({id,name,sourceUrl,categoryId})=>({id,name,sourceUrl,categoryId}))(app)),
    suitability:read('suitability').filter(s=>s.status==='verified'),
    upgrades:read('upgrades').map(row=>({...row,status:row.status==='verified'?'verified':'illustrative'})),buildAdvice
  }
}
