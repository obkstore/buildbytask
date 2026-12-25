import fs from 'node:fs'
import path from 'node:path'

export function amazonUrl(href, tag='') {
  if (href == null) return null
  const url = new URL(href)
  if (url.protocol !== 'https:' || !['amazon.com','www.amazon.com','amzn.to'].includes(url.hostname)
      || url.username || url.password || url.port) throw Error('Expected an HTTPS Amazon.com or amzn.to link')
  const short=url.hostname==='amzn.to'
  const search=url.pathname==='/s' && url.searchParams.get('k')?.trim()
  const item=/\/(?:dp|gp\/product|gp\/aw\/d)\/[A-Z0-9]{10}(?:\/|$)/i.test(url.pathname)
  if (short ? !/^\/[a-z0-9_-]+\/?$/i.test(url.pathname) : !(search||item)) throw Error('Use a product or search URL')
  if (url.searchParams.getAll('tag').length>1 || (url.searchParams.has('tag') && !url.searchParams.get('tag').trim())) throw Error('Invalid Amazon tag')
  if (tag && url.hostname !== 'amzn.to' && !url.searchParams.has('tag')) url.searchParams.set('tag',tag)
  return url.toString()
}

export function amazonSearchUrl(brandOrModel, tag='') {
  const url = new URL('https://www.amazon.com/s')
  url.searchParams.set('k', String(brandOrModel).trim())
  if (tag) url.searchParams.set('tag', tag)
  return url.toString()
}

export function amazonProductUrl(asin, tag='') {
  if (!/^[A-Z0-9]{10}$/i.test(String(asin || ''))) throw Error('Invalid ASIN')
  const url = new URL(`https://www.amazon.com/dp/${String(asin).toUpperCase()}`)
  if (tag) url.searchParams.set('tag', tag)
  return url.toString()
}

export function paidLink(href,tag='') {
  if(!href) return false
  const url=new URL(amazonUrl(href,tag))
  return url.hostname==='amzn.to'||Boolean(url.searchParams.get('tag'))
}

export function indexProducts(products) {
  const byId = new Map(), byLabel = new Map(), byBenchmark = new Map()
  function register(map,key,product) {
    if (map.has(key) && map.get(key)!==product) throw Error('Ambiguous product key: '+key)
    map.set(key,product)
  }
  for (const product of products) {
    const {id,type,name,image,affiliateUrl,legacyLabels=[],benchmarkNames=[]}=product
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id||'') || !type?.trim() || !name?.trim()
        || !product.shortSpec?.trim() || typeof product.isSample!=='boolean') throw Error('Incomplete product: '+id)
    if (!image?.startsWith('/images/') || image.includes('..') || image.includes('\\')
        || !fs.existsSync(path.join(process.cwd(),'public',image))) throw Error('Missing local image for '+id)
    if (affiliateUrl!==null) {
      if (typeof affiliateUrl!=='string') throw Error('Expected affiliateUrl or null for '+id)
      try { amazonUrl(affiliateUrl) } catch { throw Error('Invalid Amazon link for '+id) }
    }
    register(byId,id,product)
    for (const label of [name,...legacyLabels]) register(byLabel,label,product)
    for (const label of benchmarkNames) register(byBenchmark,type+'|'+label,product)
  }
  return {byId,byLabel,byBenchmark}
}

export function shoppingMarker(index,match) {
  const legacy=match[0].includes('](')
  const product=(legacy?index.byLabel:index.byId).get(match[1])
  if (!legacy&&!product) throw Error('Unknown guide product: '+match[1])
  return {label:legacy?match[1]:product.name, href:product?.affiliateUrl??null}
}

export const markerPattern=()=>/^::amazon\[([^\]\n]+)\](?:\(https:\/\/www\.amazon\.com\/[^\s]+\))?\s*$/gm

export function connectProducts(catalog,products) {
  const {byId,byBenchmark}=indexProducts(products)
  for (const part of catalog.parts) {
    if (!part.benchmarkBuildId) continue
    if (byId.has(part.id)) throw Error('Product ID conflicts with reference part: '+part.id)
    const product=byBenchmark.get(part.type+'|'+part.name)
    if (!product) continue
    // Keep the original test hardware name and rig ID even when the shop listing changes.
    Object.assign(part,{
      productId:product.id, productName:product.name, image:product.image, imageKind:product.imageKind,
      illustrativeImage:product.image.startsWith('/images/placeholders/') || product.imageKind==='generated-category',
      shortSpec:product.shortSpec, affiliateUrl:product.affiliateUrl, isSample:product.isSample
    })
  }
  for (const build of catalog.builds) {
    if (build.benchmarkBuildId) continue
    for (const id of build.parts) if (!byId.has(id)) throw Error('Unknown product '+id+' in '+build.id)
  }
  return catalog
}
