import fs from 'node:fs'

const root = new URL('../', import.meta.url)
const read = name => JSON.parse(fs.readFileSync(new URL(`data/raw/open-gpu-benchmarks/${name}.json`, root), 'utf8'))
const official = read('official')
const records = official.records
  .filter(row => row.benchmark_type === 'game' && row.synthetic !== true && Number.isFinite(row.avg_fps))
  .map((row, index) => ({
    id: `open-gpu-${String(index + 1).padStart(4, '0')}`,
    game: row.game,
    gameId: row.game_id,
    gameVersion: row.game_version || '',
    gpu: row.gpu_name,
    gpuId: row.gpu_id,
    vendor: row.gpu_vendor,
    vramGb: row.vram_gb,
    gpuPowerW: row.gpu_power_w ?? row.tdp_w ?? null,
    formFactor: row.form_factor,
    resolution: row.resolution,
    preset: row.graphics_preset,
    upscaling: row.upscaling || 'Native',
    frameGeneration: Boolean(row.frame_generation),
    avgFps: row.avg_fps,
    onePercentLow: row.p1_low ?? null,
    runs: row.run_count ?? 1,
    cpu: row.cpu || row.testbench_name || '',
    memory: row.memory_type || '',
    memoryGb: row.memory_gb ?? null,
    testBench: row.testbench_name || row.testbench_id || '',
    testBenchId: row.testbench_id || '',
    os: row.os || '',
    osDetail: row.os_detail || '',
    graphicsApi: row.graphics_api || '',
    driver: row.driver || '',
    captureMethod: row.capture_method || '',
    displayMode: row.display_mode || '',
    overclocked: Boolean(row.overclocked),
    date: row.date || '',
    proofLevel: row.proof_level || 'maintainer-verified'
  }))

const output = {
  source: {
    name: official._license.attribution,
    url: 'https://opengpubenchmarks.com/',
    tablesUrl: 'https://opengpubenchmarks.com/benchmarks/',
    apiUrl: official._source.url,
    license: 'CC BY 4.0',
    licenseUrl: official._license.url,
    termsUrl: official._license.terms,
    attributionUrl: official._license.attribution_url,
    snapshot: official._source.generated_at,
    release: official.metadata.release_version,
    schema: official.metadata.schema_version,
    policy: official.metadata.comparison_policy
  },
  conditions: {
    summary: 'Official Open GPU Benchmarks runs grouped by GPU, game, resolution, graphics preset, upscaling, operating system and test bench.',
    frameGeneration: 'off unless a row explicitly says otherwise',
    sourceMethod: 'Maintainer-verified runs published in the official API snapshot'
  },
  records
}

const outputPath = new URL('../data/processed/gaming-benchmarks.json', import.meta.url)
fs.writeFileSync(outputPath, JSON.stringify(output, null, 2) + '\n')
console.log(`Prepared ${records.length} public gaming benchmark rows from ${official._source.generated_at}.`)
