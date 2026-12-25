import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
import { published } from '../lib/publication.mjs'
import { amazonUrl } from '../lib/products.mjs'

const inputPath = process.argv[2]
const skipCheck = process.argv.includes('--no-check')
if (!inputPath) {
  console.error('Usage: node scripts/import-affiliate-links.mjs <links.json|links.txt> [--no-check]')
  process.exit(1)
}

const productsPath = 'content/data/products.json'
const specs=JSON.parse(fs.readFileSync('content/data/productSpecs.json','utf8'))
const original = fs.readFileSync(productsPath, 'utf8')
const products = JSON.parse(original)
const input = fs.readFileSync(inputPath, 'utf8').trim()
if (!input) {
  console.error('The link file is empty.')
  process.exit(1)
}

function makeLookup() {
  const lookup = new Map()
  for (const product of products) {
    for (const key of [product.id, product.name, ...(product.legacyLabels || [])]) {
      const normalized = key.trim().toLowerCase()
      if (!normalized) continue
      const current = lookup.get(normalized)
      if (current && current !== product) throw Error(`Ambiguous product key: ${key}`)
      lookup.set(normalized, product)
    }
  }
  return lookup
}

function parseJson(value) {
  const parsed = JSON.parse(value)
  if (Array.isArray(parsed)) return parsed.map(item => ({key: item.id || item.name, url: item.url || item.affiliateUrl}))
  return Object.entries(parsed).map(([key, url]) => ({key, url}))
}

function parseText(value) {
  const rows = []
  for (const rawLine of value.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const match = line.match(/https:\/\/(?:www\.)?amazon\.com\/\S+|https:\/\/amzn\.to\/\S+/i)
    if (!match) throw Error(`No Amazon URL found on line: ${line}`)
    const url = match[0].replace(/[),.;]+$/, '')
    const prefix = line.slice(0, match.index).trim().replace(/[|,\t]+/g, '|')
    const fields = prefix.split('|').map(field => field.trim()).filter(Boolean)
    if (!fields.length) throw Error(`No product ID or name found on line: ${line}`)
    rows.push({keys: fields, url})
  }
  return rows
}

const lookup = makeLookup()
const rows = input.startsWith('{') || input.startsWith('[')
  ? parseJson(input).map(row => ({keys: [row.key], url: row.url}))
  : parseText(input)
const changed = []
const seen = new Set()

for (const row of rows) {
  if (!row.url) throw Error('Each row needs a URL')
  const product = row.keys.map(key => lookup.get(String(key).trim().toLowerCase())).find(Boolean)
  if (!product) throw Error(`No product matched: ${row.keys.join(' | ')}`)
  if (!published(product,specs[product.id])) throw Error('Cannot attach a link to an unpublished record: '+product.id)
  if (row.keys.some(key=>lookup.get(String(key).trim().toLowerCase())!==product)) throw Error('Inconsistent product identifiers')
  if (seen.has(product.id)) throw Error(`Product appears more than once: ${product.id}`)
  seen.add(product.id)
  const url = amazonUrl(row.url)
  if(new URL(url).pathname==='/s') throw Error('Use a specific listing for batch assignments')
  product.affiliateUrl = url
  changed.push(`${product.id} <- ${url}`)
}

fs.writeFileSync(productsPath, JSON.stringify(products, null, 2) + '\n')
if (!skipCheck) {
  const command = process.platform === 'win32' ? 'cmd.exe' : 'npm'
  const args = process.platform === 'win32' ? ['/d', '/s', '/c', 'npm run check'] : ['run', 'check']
  const result = spawnSync(command, args, {stdio: 'inherit'})
  if (result.status !== 0) {
    fs.writeFileSync(productsPath, original)
    console.error('The check failed. products.json was restored.')
    process.exit(result.status || 1)
  }
}
console.log(`Updated ${changed.length} affiliate links.`)
for (const line of changed) console.log(line)
