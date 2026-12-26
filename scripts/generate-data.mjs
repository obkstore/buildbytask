import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {readCatalogRows, specsForRow} from '../lib/catalogCsv.mjs'

const root = process.cwd()
const output = path.join(root, 'src', 'generated')
const catalogSource = path.join(root, 'content', 'data')
const processedSource = path.join(root, 'data', 'processed')
const fpsSource = path.join(root, 'data', 'raw', 'pc-game-fps-games.csv')
const publicData = path.join(root, 'public', 'data', 'pc-game-fps-games')
const workloadTypeSource = path.join(root, 'data', 'benchmarks', 'gaming-workload-types.json')

function parseCsv(text) {
  const rows = []
  let row = [], field = '', quoted = false
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i += 1 }
      else if (char === '"') quoted = false
      else field += char
    } else if (char === '"') quoted = true
    else if (char === ',') { row.push(field); field = '' }
    else if (char === '\n') { row.push(field); rows.push(row); row = []; field = '' }
    else if (char !== '\r') field += char
  }
  if (quoted) throw new Error('Unclosed CSV quote in data/raw/pc-game-fps-games.csv')
  if (field || row.length) { row.push(field); rows.push(row) }
  const headers = rows.shift()
  if (!headers?.length) throw new Error('The gaming CSV has no header row')
  return rows.filter(values => values.some(Boolean)).map((values, index) => {
    if (values.length !== headers.length) throw new Error(`Gaming CSV row ${index + 2} has ${values.length} fields; expected ${headers.length}`)
    return Object.fromEntries(headers.map((header, column) => [header, values[column]]))
  })
}

function numeric(value) {
  if (value === '' || value == null) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function sourceRows() {
  const rows = parseCsv(fs.readFileSync(fpsSource, 'utf8').replace(/^\uFEFF/, ''))
  const errors = []
  const seen = new Map()
  const records = rows.map((row, index) => {
    const line = index + 2
    if (!row.name) errors.push({ file: 'data/raw/pc-game-fps-games.csv', line, reason: 'missing name' })
    if (!row.page_url) errors.push({ file: 'data/raw/pc-game-fps-games.csv', line, reason: 'missing page_url' })
    for (const key of ['release_year', 'steam_appid', 'min_ram_gb', 'rec_ram_gb', 'min_gpu_g3d', 'rec_gpu_g3d', ...Object.keys(row).filter(key => key.startsWith('fps_'))]) {
      if (row[key] !== '' && numeric(row[key]) === null) errors.push({ file: 'data/raw/pc-game-fps-games.csv', line, reason: `bad number in ${key}` })
    }
    const duplicateKey = `${row.name}|${row.page_url}`
    if (seen.has(duplicateKey)) errors.push({ file: 'data/raw/pc-game-fps-games.csv', line, reason: `duplicate of line ${seen.get(duplicateKey)}` })
    else seen.set(duplicateKey, line)
    const fps = Object.fromEntries(Object.entries(row).filter(([key, value]) => key.startsWith('fps_') && value !== '').map(([key, value]) => [key, numeric(value)]))
    return {
      id: `pcgb-${String(index + 1).padStart(5, '0')}`,
      name: row.name,
      releaseYear: numeric(row.release_year),
      steamAppId: numeric(row.steam_appid),
      minimum: { gpu: row.min_gpu || null, cpu: row.min_cpu || null, ramGb: numeric(row.min_ram_gb), g3dMark: numeric(row.min_gpu_g3d) },
      recommended: { gpu: row.rec_gpu || null, cpu: row.rec_cpu || null, ramGb: numeric(row.rec_ram_gb), g3dMark: numeric(row.rec_gpu_g3d) },
      engineFpsCap: numeric(row.engine_fps_cap),
      fps1080pHigh: fps,
      pageUrl: row.page_url,
      sourceKind: 'published requirements and model estimates',
      sourceNote: 'This source row is a game requirements/model estimate record, not a controlled lab run. No CPU, memory, driver or capture conditions are supplied by the source.'
    }
  })
  if (errors.length) {
    const preview = errors.slice(0, 10).map(error => `${error.file}:${error.line} ${error.reason}`).join('\n')
    throw new Error(`Gaming CSV validation rejected ${errors.length} row checks.\n${preview}`)
  }
  return { records, report: { file: 'data/raw/pc-game-fps-games.csv', totalRows: rows.length, acceptedRows: rows.length, rejectedRows: 0, duplicateRows: 0, errors: [], note: 'Rows are preserved one-for-one and are shown as source catalog estimates, separate from measured benchmark runs.' } }
}

function canonicalGpu(value) {
  if (/^GeForce\s/i.test(value || '')) return `NVIDIA ${value}`
  return value || ''
}

function canonicalPreset(value) {
  return String(value || '').replace(/^Ray Tracing:/i, 'Ray tracing ·')
}

function buildDisplay(records) {
  const mapping = JSON.parse(fs.readFileSync(workloadTypeSource, 'utf8'))
  const byName = new Map(mapping.workloads.map(item => [item.sourceName, item]))
  const official = JSON.parse(fs.readFileSync(path.join(root, 'data', 'raw', 'open-gpu-benchmarks', 'official.json'), 'utf8'))
  const officialTypes = new Map([...new Set(official.records.map(row => [row.game, row.game_type]))])
  const unknownNames = [...new Set(records.map(row => row.game).filter(name => !byName.has(name)))]
  const mismatches = mapping.workloads.filter(item => officialTypes.has(item.sourceName) && officialTypes.get(item.sourceName) !== item.type)
  if (mismatches.length) throw new Error(`Gaming workload mapping disagrees with the official source: ${mismatches.map(item => item.sourceName).join(', ')}`)
  const displayRecords = records.map(row => {
    const item = byName.get(row.game) || {displayName: row.game, type: 'unknown', description: 'The source does not identify this workload type.', source: {file: 'unclassified', field: 'unverified', value: 'unknown', url: ''}}
    const display = {
      ...row,
      sourceGame: row.game,
      game: item.displayName,
      type: item.type,
      gameDescription: item.description,
      classificationSource: item.source,
      gpu: canonicalGpu(row.gpu),
      gpuDescription: `${canonicalGpu(row.gpu)} is the graphics processor used for this result. FPS only applies to the listed game, resolution and preset.`,
      preset: canonicalPreset(row.preset),
      evidence: row.proofLevel === 'modeled' ? 'modeled' : 'measured'
    }
    return display
  })
  const duplicateIds = displayRecords.filter((row, index, all) => all.findIndex(item => item.id === row.id) !== index).map(row => row.id)
  const requiredFields = ['game', 'gpu', 'preset', 'resolution', 'avgFps', 'proofLevel', 'type']
  const contextFields = ['gameVersion', 'cpu', 'memory', 'testBench']
  const incompleteRows = displayRecords.map(row => ({id: row.id, missing: [...requiredFields, ...contextFields].filter(field => row[field] == null || row[field] === '')})).filter(row => row.missing.length)
  return {
    version: mapping.version,
    checkedDate: mapping.checkedDate,
    records: displayRecords,
    report: {
      sourceRows: records.length,
      displayRows: displayRecords.length,
      duplicateIds: [...new Set(duplicateIds)],
      duplicateCount: new Set(duplicateIds).size,
      incompleteRowCount: incompleteRows.length,
      incompleteRows: incompleteRows.slice(0, 25),
      unknownNames,
      classificationMismatches: mismatches.map(item => item.sourceName),
      note: 'All source rows are retained. Incomplete context is reported and displayed as missing rather than removed.'
    }
  }
}

function checksum(file) {
  const bytes = fs.readFileSync(file)
  return { bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex') }
}

function copyJson(name, target) {
  const source = path.join(catalogSource, `${name}.json`)
  const parsed = JSON.parse(fs.readFileSync(source, 'utf8'))
  fs.writeFileSync(path.join(target, `${name}.json`), `${JSON.stringify(parsed)}\n`)
  return { file: path.relative(root, source).replaceAll('\\', '/'), ...checksum(source), rows: Array.isArray(parsed) ? parsed.length : Object.keys(parsed).length }
}

function writeJson(target, name, value) { fs.writeFileSync(path.join(target, name), `${JSON.stringify(value)}\n`) }

function jsonArray(value, fallback = []) {
  if (!value) return fallback
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : fallback } catch { return fallback }
}

function productFromCatalogRow(row, existing) {
  const previous = existing || {}
  const shortSpec = row.short_description || row.short_spec || previous.shortSpec || `${row.brand} ${row.model}`.trim()
  const labels = jsonArray(row.legacy_labels, previous.legacyLabels || [row.name])
  const benchmarkNames = jsonArray(row.benchmark_names, previous.benchmarkNames || [])
  return {
    ...previous,
    id: row.id,
    type: row.category,
    name: row.name || previous.name || `${row.brand} ${row.model}`.trim(),
    shortSpec,
    image: row.image || previous.image || `/images/generated/${row.category.toLowerCase().replaceAll(' ', '-')}.webp`,
    imageKind: row.image_kind || previous.imageKind || 'generated-category',
    asin: row.asin || previous.asin || null,
    isSample: row.is_sample ? row.is_sample === 'true' : Boolean(previous.isSample),
    legacyLabels: labels,
    benchmarkNames: benchmarkNames.length ? benchmarkNames : previous.benchmarkNames,
    affiliateUrl: row.amazon_url || previous.affiliateUrl || null,
    ...(existing ? {} : {catalogSource: 'csv'})
  }
}

function detailFromCatalogRow(row) {
  return {
    kind: row.kind || 'Model',
    specs: specsForRow(row),
    ...(row.publication ? { publication: row.publication } : {}),
    ...(row.use ? { use: row.use } : {}),
    ...(row.check ? { check: row.check } : {}),
    ...(row.source_url ? { source: row.source_url } : {})
  }
}

function build() {
  const temporary = path.join(root, 'src', `.generated-${process.pid}-${Date.now()}`)
  const publicTemporary = path.join(root, 'public', `.fps-${process.pid}-${Date.now()}`)
  fs.mkdirSync(temporary, { recursive: true })
  fs.mkdirSync(publicTemporary, { recursive: true })
  try {
    const sourceManifest = []
    for (const name of ['apps', 'buildAdvice', 'builds', 'categories', 'config', 'games', 'learning', 'performance', 'productPhotos', 'products', 'productSpecs', 'suitability', 'upgrades']) sourceManifest.push(copyJson(name, temporary))
    const pilotBuildFile = path.join(root, 'data', 'catalog', 'gaming-builds-pilot.json')
    const pilotBuilds = JSON.parse(fs.readFileSync(pilotBuildFile, 'utf8'))
    const expandedBuildFile = path.join(root, 'data', 'catalog', 'expanded-custom-builds.json')
    const expandedBuilds = JSON.parse(fs.readFileSync(expandedBuildFile, 'utf8'))
    const existingBuilds = JSON.parse(fs.readFileSync(path.join(temporary, 'builds.json'), 'utf8'))
    const existingBuildIds = new Set(existingBuilds.map(build => build.id))
    for (const build of [...pilotBuilds, ...expandedBuilds]) {
      if (existingBuildIds.has(build.id)) throw new Error(`Gaming pilot build id already exists: ${build.id}`)
      existingBuildIds.add(build.id)
      existingBuilds.push(build)
    }
    writeJson(temporary, 'builds.json', existingBuilds)
    const buildAdvice = JSON.parse(fs.readFileSync(path.join(temporary, 'buildAdvice.json'), 'utf8'))
    for (const build of [...pilotBuilds, ...expandedBuilds]) {
      if (!buildAdvice.builds[build.id]) {
        const categoryIds = build.categoryIds || []
        const categoryApps = { 'it-programming': 'docker', engineering: 'matlab', creative: 'premiere', 'everyday-student': 'libreoffice' }
        buildAdvice.builds[build.id] = {
          isSample: false,
          appearance: [build.customBuild ? `${categoryIds[0] || 'Custom'} custom build` : 'Gaming pilot'],
          lastUpdated: '2026-12-24',
          reviewer: build.customBuild ? 'Custom-build validation' : 'Pilot validation',
          changelog: [build.customBuild ? 'Added a validated custom-build catalog plan.' : 'Added the four-tier Gaming custom-build pilot.', 'Validated catalog compatibility before publication.'],
          categories: Object.fromEntries(categoryIds.map(categoryId => [categoryId, { spend: 'Match the graphics card and display target first.', save: 'Reuse peripherals and add storage only when needed.', status: 'needs-source', sourceUrl: null, lastVerified: null, appId: categoryApps[categoryId] || null }]))
        }
      }
    }
    writeJson(temporary, 'buildAdvice.json', buildAdvice)
    sourceManifest.push({ file: 'data/catalog/gaming-builds-pilot.json', ...checksum(pilotBuildFile), rows: pilotBuilds.length })
    sourceManifest.push({ file: 'data/catalog/expanded-custom-builds.json', ...checksum(expandedBuildFile), rows: expandedBuilds.length })
    const catalogCsv = readCatalogRows()
    const products = JSON.parse(fs.readFileSync(path.join(temporary, 'products.json'), 'utf8'))
    const productSpecs = JSON.parse(fs.readFileSync(path.join(temporary, 'productSpecs.json'), 'utf8'))
    const productsById = new Map(products.map(product => [product.id, product]))
    for (const row of catalogCsv.rows) {
      const existing = productsById.get(row.id)
      const product = productFromCatalogRow(row, existing)
      if (!existing) products.push(product)
      else Object.assign(existing, product)
      productsById.set(row.id, existing || product)
      productSpecs[row.id] = detailFromCatalogRow(row)
    }
    writeJson(temporary, 'catalog-index.json', products)
    writeJson(temporary, 'productSpecs.json', productSpecs)
    writeJson(path.join(root, 'public', 'data'), 'ai-catalog.json', {
      generatedAt: new Date().toISOString(),
      products: products.filter(product => !product.benchmarkBuildId && productSpecs[product.id]?.publication === 'public').map(({id, type, name, shortSpec, isSample}) => ({id, type, name, shortSpec, isSample, specs: productSpecs[id]?.specs || {}, use: productSpecs[id]?.use || '', check: productSpecs[id]?.check || '', publication: productSpecs[id]?.publication || ''}))
    })
    const gaming = sourceRows()
    const benchmarkRuns = JSON.parse(fs.readFileSync(path.join(processedSource, 'gaming-benchmarks.json'), 'utf8'))
    const display = buildDisplay(benchmarkRuns.records)
    sourceManifest.push({ file: 'data/benchmarks/gaming-workload-types.json', ...checksum(workloadTypeSource), rows: display.records.length })
    const processed = {}
    for (const name of ['blender-scores', 'gaming-benchmarks', 'blender_open_data_4_5_0']) {
      const source = path.join(processedSource, `${name}.json`)
      const value = JSON.parse(fs.readFileSync(source, 'utf8'))
      writeJson(temporary, `${name}.json`, value)
      processed[name] = { file: path.relative(root, source).replaceAll('\\', '/'), ...checksum(source), rows: Array.isArray(value) ? value.length : (value.records?.length ?? Object.keys(value).length) }
    }
    writeJson(temporary, 'pc-game-fps-games.json', gaming.records)
    writeJson(temporary, 'gaming-benchmark-display.json', display)
    writeJson(publicTemporary, 'requirements.json', gaming.records.map(row => ({ id: row.id, name: row.name, releaseYear: row.releaseYear, minimum: row.minimum, recommended: row.recommended, modelFpsCount: Object.keys(row.fps1080pHigh || {}).length, pageUrl: row.pageUrl })))
    const chunkSize = 250
    const chunks = []
    for (let start = 0; start < gaming.records.length; start += chunkSize) {
      const name = `chunk-${String(chunks.length).padStart(3, '0')}.json`
      writeJson(publicTemporary, name, gaming.records.slice(start, start + chunkSize))
      chunks.push(name)
    }
    writeJson(publicTemporary, 'index.json', { totalRows: gaming.records.length, chunkSize, chunks })
    const catalogFiles = catalogCsv.files.map(file => ({ file: `data/catalog-next/${file}`, ...checksum(path.join(root, 'data', 'catalog-next', file)), rows: file === 'needs_review.csv' ? catalogCsv.needsReview.length : catalogCsv.rows.filter(row => row._file === file).length }))
    writeJson(temporary, 'data-quality.json', { gamingCsv: gaming.report, catalogCsv: catalogCsv.report, processed, generatedAt: new Date().toISOString() })
    const manifest = { generatedAt: new Date().toISOString(), sources: [...sourceManifest, ...catalogFiles, ...Object.values(processed), { file: 'data/raw/pc-game-fps-games.csv', ...checksum(fpsSource), rows: gaming.records.length }], outputs: { catalogRows: products.length, catalogCsvRows: catalogCsv.rows.length, gamingSourceRows: gaming.records.length, measuredGamingRuns: JSON.parse(fs.readFileSync(path.join(processedSource, 'gaming-benchmarks.json'), 'utf8')).records.length } }
    writeJson(temporary, 'manifest.json', manifest)
    fs.rmSync(output, { recursive: true, force: true })
    fs.renameSync(temporary, output)
    fs.rmSync(publicData, { recursive: true, force: true })
    fs.mkdirSync(path.dirname(publicData), { recursive: true })
    fs.renameSync(publicTemporary, publicData)
    console.log(`Generated ${sourceManifest.length} catalog files, ${gaming.records.length} gaming source rows and ${manifest.outputs.measuredGamingRuns} measured gaming runs.`)
  } catch (error) {
    fs.rmSync(temporary, { recursive: true, force: true })
    fs.rmSync(publicTemporary, { recursive: true, force: true })
    throw error
  }
}

build()
