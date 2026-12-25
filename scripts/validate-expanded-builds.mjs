import fs from 'node:fs'
import {getPublicCatalog} from '../lib/catalog.js'
import {getProducts} from '../lib/productCatalog.mjs'
import {categoryMembers, compatibilityWarnings} from '../lib/buildPlanner.mjs'

const source = JSON.parse(fs.readFileSync('data/catalog/expanded-custom-builds.json', 'utf8'))
const catalog = getPublicCatalog()
const products = getProducts(catalog, {includeExpanded: true})
const byId = new Map(products.map(product => [product.id, product]))
const expected = {gaming: 24, 'it-programming': 24, engineering: 24, creative: 24, 'everyday-student': 24}

if (source.length !== 108) throw new Error(`Expected 108 expanded builds, found ${source.length}`)
const sourceIds = new Set()
for (const build of source) {
  if (sourceIds.has(build.id)) throw new Error(`Duplicate expanded build id: ${build.id}`)
  sourceIds.add(build.id)
  if (!build.customBuild) throw new Error(`${build.id} is missing customBuild=true`)
  if (!build.categoryIds?.length || !build.budgetTier || !build.purpose || !build.targetUser) throw new Error(`${build.id} is missing required plan fields`)
  if (!build.partReasons || Object.keys(build.partReasons).length !== build.parts.length) throw new Error(`${build.id} must explain every selected part`)
  if (!Array.isArray(build.upgradePath) || build.upgradePath.length < 2) throw new Error(`${build.id} is missing an upgrade path`)
  const parts = build.parts.map(id => byId.get(id))
  if (parts.some(part => !part)) throw new Error(`${build.id} references a missing product`)
  if (new Set(parts.map(part => part.type)).size !== parts.length) throw new Error(`${build.id} has duplicate component types`)
  const warnings = compatibilityWarnings(parts)
  if (warnings.length) throw new Error(`${build.id} failed compatibility: ${warnings.join(' | ')}`)
  const gpu = parts.find(part => part.type === 'GPU')
  if (gpu) {
    const evidence = build.compatibilityEvidence
    if (!evidence?.gpuLengthMm || !evidence?.gpuPowerConnector || !URL.canParse(evidence.sourceUrl)) throw new Error(`${build.id} is missing GPU fit evidence`)
    const computerCase = parts.find(part => part.type === 'Case')
    const cooler = parts.find(part => part.type === 'Cooler')
    const number = (value) => Number(String(value).match(/\d+(?:\.\d+)?/)?.[0])
    const caseClearance = number(Object.entries(computerCase.specs || {}).find(([key]) => /GPU clearance/i.test(key))?.[1])
    const coolerHeight = number(Object.entries(computerCase.specs || {}).find(([key]) => /Cooler height/i.test(key))?.[1])
    const selectedCoolerHeight = number(Object.entries(cooler.specs || {}).find(([key]) => /Height/i.test(key))?.[1])
    if (!(Number(evidence.gpuLengthMm) <= caseClearance) || !(selectedCoolerHeight <= coolerHeight)) throw new Error(`${build.id} failed physical clearance evidence`)
  }
}

for (const [categoryId, target] of Object.entries(expected)) {
  const members = categoryMembers(catalog.builds, categoryId)
  if (members.length !== target) throw new Error(`${categoryId} has ${members.length} published plans; expected ${target}`)
  const signatures = new Set()
  for (const build of members.filter(item => item.customBuild)) {
    const signature = build.parts.slice().sort().join('|')
    if (signatures.has(signature)) throw new Error(`${categoryId} contains duplicate part signature: ${build.id}`)
    signatures.add(signature)
  }
}

console.log(`Validated ${source.length} expanded custom builds: 24 published plans in each of Gaming, IT and Programming, Engineering, Creative, and Everyday Student; all parts resolve, compatibility checks pass, physical evidence is present, and signatures are unique within each section.`)
