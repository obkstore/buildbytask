import fs from 'node:fs'
import path from 'node:path'

export const catalogDirectory = path.join(process.cwd(), 'data', 'catalog')

export function parseCsv(text, file = 'catalog.csv') {
  const rows = []; let row = []; let field = ''; let quoted = false
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i]
    if (quoted) { if (c === '"' && text[i + 1] === '"') { field += '"'; i += 1 } else if (c === '"') quoted = false; else field += c }
    else if (c === '"') quoted = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = '' }
    else if (c !== '\r') field += c
  }
  if (quoted) throw new Error(`Unclosed quote in ${file}`)
  if (field || row.length) { row.push(field); rows.push(row) }
  const headers = rows.shift()?.map(value => value.trim())
  if (!headers?.length) throw new Error(`${file} has no header row`)
  return rows.filter(values => values.some(Boolean)).map((values, index) => {
    if (values.length !== headers.length) throw new Error(`${file}:${index + 2} has ${values.length} columns; expected ${headers.length}`)
    return Object.fromEntries(headers.map((header, column) => [header, values[column].trim()]))
  })
}

const numberFields = ['release_year', 'cores', 'threads', 'base_ghz', 'boost_ghz', 'tdp_w', 'cache_mb', 'vram_gb', 'bus_bits', 'boost_mhz', 'length_mm', 'recommended_psu_w', 'ram_slots', 'max_ram_gb', 'm2_slots', 'capacity_gb', 'speed_mts', 'read_mbps', 'write_mbps', 'wattage', 'max_gpu_length_mm', 'fans_included', 'radiator_mm', 'tdp_rating_w', 'height_mm', 'size_in', 'refresh_hz', 'response_ms', 'ram_gb', 'storage_gb', 'display_in', 'battery_wh', 'weight_kg']
const ranges = { release_year: [1990, 2035], cores: [1, 256], threads: [1, 512], base_ghz: [0.1, 10], boost_ghz: [0.1, 10], tdp_w: [1, 2000], vram_gb: [1, 256], bus_bits: [8, 4096], capacity_gb: [1, 100000], speed_mts: [100, 200000], wattage: [1, 5000], size_in: [5, 100], refresh_hz: [1, 1000], response_ms: [0.01, 100] }

export function readCatalogRows() {
  if (!fs.existsSync(catalogDirectory)) return { rows: [], needsReview: [], files: [] }
  const files = fs.readdirSync(catalogDirectory).filter(file => file.endsWith('.csv')).sort()
  const rows = []; const needsReview = []; const errors = []; let total = 0
  for (const file of files) {
    const values = parseCsv(fs.readFileSync(path.join(catalogDirectory, file), 'utf8'), `data/catalog/${file}`)
    total += values.length
    if (file === 'needs_review.csv') { needsReview.push(...values.map(row => ({...row, _file: file}))); continue }
    values.forEach((row, index) => {
      const line = index + 2; const fail = reason => errors.push({file: `data/catalog/${file}`, line, reason})
      for (const required of ['id', 'category', 'brand', 'model', 'short_description', 'best_for', 'source_url', 'verified']) if (!row[required]) fail(`missing ${required}`)
      if (Object.keys(row).some(key => /price|cost|msrp|amount/i.test(key))) fail('price column is forbidden')
      if (row.verified !== 'true') fail('catalog rows must be verified=true; move uncertain rows to needs_review.csv')
      for (const key of numberFields) if (row[key] && (!Number.isFinite(Number(row[key])) || (ranges[key] && (Number(row[key]) < ranges[key][0] || Number(row[key]) > ranges[key][1])))) fail(`invalid numeric ${key}`)
      if (!URL.canParse(row.source_url) || new URL(row.source_url).protocol !== 'https:') fail('source_url must be HTTPS')
      rows.push({...row, _file: file, _line: line})
    })
  }
  const ids = new Map(); const models = new Map()
  for (const row of rows) {
    if (ids.has(row.id)) errors.push({file: row._file, line: row._line, reason: `duplicate id also in ${ids.get(row.id)}`}); else ids.set(row.id, row._file)
    const modelKey = `${row.brand}|${row.model}`.toLowerCase()
    if (models.has(modelKey)) errors.push({file: row._file, line: row._line, reason: `duplicate model also in ${models.get(modelKey)}`}); else models.set(modelKey, row._file)
  }
  if (errors.length) { const preview = errors.slice(0, 12).map(error => `${error.file}:${error.line} ${error.reason}`).join('\n'); throw new Error(`Catalog validation rejected ${errors.length} checks.\n${preview}`) }
  return { rows, needsReview, files, report: { totalRows: total, acceptedRows: rows.length, rejectedRows: needsReview.length, needsReviewRows: needsReview.length, errors } }
}

export function specsForRow(row) {
  const get = (key, suffix = '') => row[key] ? `${row[key]}${suffix}` : ''
  const specs = {}
  const put = (key, value) => { if (value) specs[key] = value }
  if (row.category === 'CPU') { put('Cores', get('cores')); put('Threads', get('threads')); put('Base clock', get('base_ghz', ' GHz')); put('Max boost', get('boost_ghz', ' GHz')); put('Socket', row.socket); put('Default TDP', get('tdp_w', ' W')); put('Integrated graphics', row.igpu); put('L3 cache', get('cache_mb', ' MB')); put('Memory', 'DDR4 / DDR5') }
  if (row.category === 'GPU') { put('Chip', row.chip); put('Memory', get('vram_gb', ' GB ') + (row.vram_type || '')); put('Memory bus', get('bus_bits', ' bit')); put('Boost clock', get('boost_mhz', ' MHz')); put('Graphics power', get('tdp_w', ' W')); put('Suggested system PSU', get('recommended_psu_w', ' W')); put('Length', get('length_mm', ' mm')); put('Power connectors', row.power_connectors) }
  if (row.category === 'Motherboard') { put('Socket', row.socket); put('Chipset', row.chipset); put('Memory slots', get('ram_slots', ' × ') + (row.ram_type || '')); put('Board size', row.form_factor); put('Maximum memory', get('max_ram_gb', ' GB')); put('M.2 slots', get('m2_slots')); put('Wi-Fi', row.wifi) }
  if (row.category === 'RAM') { put('Capacity', get('capacity_gb', ' GB')); put('Generation', row.type); put('Kit', row.kit); put('Speed', get('speed_mts', ' MT/s')); put('CAS latency', row.cas_latency) }
  if (row.category === 'SSD' || row.category === 'HDD') { put('Capacity', get('capacity_gb', ' GB')); put('Interface', row.interface); put('Format', row.form_factor); put('Read', get('read_mbps', ' MB/s')); put('Write', get('write_mbps', ' MB/s')) }
  if (row.category === 'PSU') { put('Output', get('wattage', ' W')); put('Efficiency', row.efficiency_rating); put('Modular', row.modular); put('Format', row.form_factor) }
  if (row.category === 'Case') { put('Board size', row.form_factor_support); put('GPU clearance', get('max_gpu_length_mm', ' mm')); put('Fans included', get('fans_included')); put('Cooler height', get('cooler_height_mm', ' mm')); put('PSU format', row.psu_format) }
  if (row.category === 'Cooler') { put('Type', row.type); put('Radiator', get('radiator_mm', ' mm')); put('Selected sockets', row.selected_sockets || row.socket_support); put('Height', get('height_mm', ' mm')); put('TDP rating', get('tdp_rating_w', ' W')) }
  if (row.category === 'Monitor') { put('Size', get('size_in', ' in')); put('Resolution', row.resolution); put('Refresh', get('refresh_hz', ' Hz')); put('Panel', row.panel); put('Response', get('response_ms', ' ms')); put('Inputs', row.inputs) }
  if (row.category === 'Laptop') { put('Brand', row.brand); put('Model', row.model); put('Processor', row.cpu); put('Memory', get('ram_gb', ' GB ') + (row.ram_type || '')); put('Storage', get('storage_gb', ' GB')); put('Display', get('display_in', ' in ') + (row.resolution || '')); put('Graphics', row.gpu); put('Operating system', row.os) }
  return specs
}
