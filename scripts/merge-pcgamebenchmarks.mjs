import fs from 'node:fs'

const parseCsv = text => {
  const rows = []
  let row = [], value = '', quoted = false
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]
    if (char === '"' && text[i + 1] === '"') { value += '"'; i += 1; continue }
    if (char === '"') { quoted = !quoted; continue }
    if (char === ',' && !quoted) { row.push(value); value = ''; continue }
    if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i += 1
      row.push(value); value = ''
      if (row.some(cell => cell.length)) rows.push(row)
      row = []
      continue
    }
    value += char
  }
  if (value.length || row.length) { row.push(value); rows.push(row) }
  const headers = rows.shift()
  return rows.map(cells => Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? ''])))
}

const input = fs.readFileSync('data/raw/pc-game-fps-games.csv', 'utf8')
const wanted = ['Fortnite', 'Grand Theft Auto V', 'Valorant', 'Apex Legends', 'Call of Duty: Warzone']
const rowsByGame = new Map()
for (const row of parseCsv(input)) {
  if (!wanted.includes(row.name)) continue
  const previous = rowsByGame.get(row.name)
  if (!previous || Number(row.release_year) > Number(previous.release_year)) rowsByGame.set(row.name, row)
}

const references = [
  ['NVIDIA GeForce RTX 3060', 'fps_1080p_high_rtx_3060'],
  ['NVIDIA GeForce RTX 4070', 'fps_1080p_high_rtx_4070'],
  ['NVIDIA GeForce RTX 4090', 'fps_1080p_high_rtx_4090']
]
const newRecords = []
for (const game of wanted) {
  const row = rowsByGame.get(game)
  if (!row) continue
  for (const [gpu, column] of references) {
    const fps = Number(row[column])
    if (!Number.isFinite(fps)) continue
    newRecords.push({
      id: `pcgb-${game.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${gpu.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      game,
      gameId: `pcgb-${row.steam_appid}`,
      gameVersion: `PCGameBenchmarks ${row.release_year}`,
      gpu,
      gpuId: gpu.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      vendor: 'NVIDIA',
      vramGb: null,
      gpuPowerW: null,
      formFactor: 'desktop',
      resolution: '1080p',
      preset: 'High',
      upscaling: 'None',
      frameGeneration: 'Off',
      avgFps: fps,
      onePercentLow: null,
      runs: 1,
      cpu: 'Not specified by source model',
      memory: 'Not specified by source model',
      memoryGb: null,
      testBench: 'PCGameBenchmarks reference GPU model estimate',
      testBenchId: 'pcgamebenchmarks-model',
      os: 'Not specified',
      osDetail: 'Model estimate at 1080p High. No ray tracing, upscaling or frame generation.',
      graphicsApi: 'Not specified',
      driver: 'Not specified',
      captureMethod: 'Model estimate, not a direct measurement',
      displayMode: '1080p High',
      overclocked: false,
      date: '2026-12-01',
      proofLevel: 'modeled'
    })
  }
}

const outputPath = 'data/processed/gaming-benchmarks.json'
const report = JSON.parse(fs.readFileSync(outputPath, 'utf8'))
const existingIds = new Set(report.records.map(row => row.id))
report.records.push(...newRecords.filter(row => !existingIds.has(row.id)))
report.sources = [...(report.sources || []), {
  name: 'PCGameBenchmarks public dataset',
  public: true,
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  sourceUrl: 'https://github.com/emilioagustin83/pc-game-fps-dataset',
  tablesUrl: 'https://pcgamebenchmarks.com/methodology',
  snapshot: '2026-12-01',
  release: '2026-12-01',
  method: 'Model estimates at 1080p High for reference GPUs. These rows are labeled estimates and preserve the source limitations.'
}]
fs.writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`)
console.log(`Added ${newRecords.length} CC BY 4.0 model rows for ${rowsByGame.size} requested games.`)
