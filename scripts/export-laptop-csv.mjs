import fs from 'node:fs'
import path from 'node:path'
const products = JSON.parse(fs.readFileSync('content/data/products.json'))
const details = JSON.parse(fs.readFileSync('content/data/productSpecs.json'))
const allRows = products.filter(product => product.type === 'Laptop').map(product => {
  const specs = details[product.id]?.specs || {}
  const value = key => specs[key] || ''
  return { id: product.id, category: 'Laptop', brand: value('Brand'), model: value('Model') || product.name, series: '', release_year: '', short_description: product.shortSpec, best_for: details[product.id]?.use || 'Portable computing', pros: '', cons: '', asin: '', source_url: details[product.id]?.source || '', source_note: 'manufacturer configuration page already recorded in the project', verified: 'true', cpu: value('Processor'), gpu: value('Graphics'), ram_gb: (value('Memory').match(/\d+(?:\.\d+)?/) || [''])[0], ram_type: '', storage_gb: (value('Storage').match(/\d+(?:\.\d+)?/) || [''])[0], display_in: (value('Display').match(/\d+(?:\.\d+)?/) || [''])[0], resolution: '', refresh_hz: '', panel: '', battery_wh: '', weight_kg: '', ports: '', os: value('Operating system'), use_case: '' }
})
const rows = allRows.filter(row => URL.canParse(row.source_url) && new URL(row.source_url).protocol === 'https:')
const needsReview = allRows.filter(row => !rows.includes(row)).map(row => ({id: row.id, category: 'Laptop', brand: row.brand, model: row.model, reason: 'existing record has no manufacturer source URL; provide one before publishing'}))
const columns = [...new Set(rows.flatMap(row => Object.keys(row)))]
const esc = value => { const text = String(value ?? ''); return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text }
const file = path.join(process.cwd(), 'data', 'catalog', 'laptop.csv')
fs.writeFileSync(file, `${columns.join(',')}\n${rows.map(row => columns.map(column => esc(row[column])).join(',')).join('\n')}\n`)
console.log(`Exported ${rows.length} existing laptop records to ${file}`)
fs.writeFileSync(path.join(process.cwd(), 'data', 'catalog', 'needs_review.csv'), `id,category,brand,model,reason\n${needsReview.map(row => Object.values(row).map(esc).join(',')).join('\n')}${needsReview.length ? '\n' : ''}`)
console.log(`Recorded ${needsReview.length} laptop records in needs_review.csv.`)
