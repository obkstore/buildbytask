import fs from 'node:fs'
import {getPublicCatalog} from '../lib/catalog.js'
import {getProducts} from '../lib/productCatalog.mjs'
import {compatibilityWarnings} from '../lib/buildPlanner.mjs'

const pilot = JSON.parse(fs.readFileSync('data/catalog/gaming-builds-pilot.json', 'utf8'))
if (pilot.length !== 4) throw new Error(`Expected four Gaming pilot builds, found ${pilot.length}`)
if (new Set(pilot.map(build => build.budgetTier)).size !== 4) throw new Error('Gaming pilot tiers must be unique')
const catalog = getPublicCatalog()
const products = getProducts(catalog, {includeExpanded: true})
const byId = new Map(products.map(product => [product.id, product]))
const signatures = new Set()
for (const build of pilot) {
  if (!build.categoryIds.includes('gaming')) throw new Error(`${build.id} is not in Gaming`)
  const parts = build.parts.map(id => byId.get(id))
  if (parts.some(part => !part)) throw new Error(`${build.id} references a missing product`)
  if (new Set(parts.map(part => part.type)).size !== parts.map(part => part.type).length) throw new Error(`${build.id} has duplicate component types`)
  const warnings = compatibilityWarnings(parts)
  if (warnings.length) throw new Error(`${build.id} failed compatibility: ${warnings.join(' | ')}`)
  const evidence = build.compatibilityEvidence
  if (!evidence?.gpuLengthMm || !evidence?.gpuPowerConnector || !URL.canParse(evidence.sourceUrl)) throw new Error(`${build.id} is missing GPU fit evidence`)
  const gpuLength = Number(String(evidence.gpuLengthMm)); const computerCase = parts.find(part => part.type === 'Case'); const cooler = parts.find(part => part.type === 'Cooler')
  const caseClearance = Number(String(Object.entries(computerCase.specs).find(([key]) => /GPU clearance/i.test(key))?.[1]).match(/\d+/)?.[0]); const coolerHeight = Number(String(Object.entries(computerCase.specs).find(([key]) => /Cooler height/i.test(key))?.[1]).match(/\d+/)?.[0]); const selectedCoolerHeight = Number(String(Object.entries(cooler.specs).find(([key]) => /Height/i.test(key))?.[1]).match(/\d+/)?.[0])
  if (!(gpuLength <= caseClearance) || !(selectedCoolerHeight <= coolerHeight)) throw new Error(`${build.id} failed physical clearance evidence`)
  const signature = parts.map(part => part.id).sort().join('|')
  if (signatures.has(signature)) throw new Error(`${build.id} duplicates another pilot build`)
  signatures.add(signature)
}
console.log(`Validated ${pilot.length} Gaming pilot builds: sockets, memory generation, case fit, cooler height, GPU clearance, GPU connector evidence and PSU limits.`)
