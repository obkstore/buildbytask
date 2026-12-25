import { readFileSync } from 'node:fs'
import { getPublicCatalog } from './catalog.js'
import { tag } from './site.js'
import { amazonProductUrl, amazonSearchUrl } from './products.mjs'
import { published } from './publication.mjs'
import { specificationStatus, isSourceLimited, missingProductFields, unavailableProductFields, unavailableRequiredFields } from './productSpecifications.mjs'

const photos = JSON.parse(readFileSync('src/generated/productPhotos.json','utf8'))

// A manually assigned catalog photo always takes priority.
function withPhoto(part) {
  const photo = photos[part.id]
  if (!photo || !part.image.startsWith('/images/placeholders/')) return part
  return {...part, image:photo.image, photo}
}

// Reference builds may have multiple aliases for a single product.
export function getProducts(catalog = getPublicCatalog(), {includeExamples = false, includeExpanded = false} = {}) {
  const details = JSON.parse(readFileSync('src/generated/productSpecs.json', 'utf8'))
  const canonical = new Map(catalog.parts.map(p => [p.id, p.productId || p.id]))
  return catalog.parts.filter(p => !p.benchmarkBuildId && !p.productId && p.id!=='lab-memory' && (includeExpanded || !p.catalogSource) && (includeExamples || published(p,details[p.id]))).map(part => {
    const detail = details[part.id] || {}
    const { kind = 'Unspecified', specs = {}, use = part.shortSpec, check, source } = detail
    const missing = missingProductFields(part, detail, {allowSourceLimited: false})
    if (missing.length) throw Error(`Incomplete ${part.type} specifications for ${part.id}: ${missing.join(', ')}`)
    const unavailable = unavailableProductFields(part, detail)
    if (unavailable.length) throw Error(`Unavailable ${part.type} specifications for ${part.id}: ${unavailable.join(', ')}`)
    if (isSourceLimited(detail) && ['GPU', 'CPU', 'PSU', 'Motherboard'].includes(part.type)) {
      const researchGaps = unavailableRequiredFields(part, detail)
      if (researchGaps.length) throw Error(`Research required for ${part.type} ${part.id}: ${researchGaps.join(', ')}`)
    }
    const builds = catalog.builds.filter(b => b.parts.some(id => canonical.get(id) === part.id))
      .map(({id, name}) => ({id, name}))
    const referenceOnly = null
    const desktopPart = part.type!=='Laptop' && published(part, detail)
    const searchUrl = !part.affiliateUrl && published(part, detail)
      ? part.asin ? amazonProductUrl(part.asin, tag) : amazonSearchUrl(part.name, tag) : null
    return {...withPhoto(part), kind, specs, use, check, source, builds, searchUrl, referenceOnly, desktopPart,
      specificationStatus: specificationStatus(part, {kind, specs}), sourceLimited: isSourceLimited({kind, specs})}
  })
}

// Keep the full attribution and retailer data out of the interactive picker.
export function getBuilderParts(catalog) {
  const products = new Map(getProducts(catalog).map(p=>[p.id,p]))
  return catalog.parts.filter(p=>!p.productId && products.get(p.id)?.desktopPart).map(part=>{
    const p=products.get(part.id)
    const facts=Object.entries(p.specs).slice(0,3).map(([key,value])=>key==='Cores'?value+' cores':value)
    return {...part, image:p.image, summary:facts.join(' / '), specs:p.specs}
  })
}
