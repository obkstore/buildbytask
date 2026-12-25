import fs from 'node:fs'
import { loadGpuPerGameFps } from '../lib/gpuData.mjs'

const productsPath = 'content/data/products.json'
const specsPath = 'content/data/productSpecs.json'
let products = JSON.parse(fs.readFileSync(productsPath, 'utf8'))
const specs = JSON.parse(fs.readFileSync(specsPath, 'utf8'))

function slugify(value) {
  return value.toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function sourceFor(type, name) {
  if (type === 'GPU') {
    if (/^(AMD|Radeon)/i.test(name)) return 'https://www.amd.com/en/products/graphics/desktops/radeon.html'
    if (/^Intel/i.test(name)) return 'https://www.intel.com/content/www/us/en/products/details/discrete-gpus/arc.html'
    return 'https://www.nvidia.com/en-us/geforce/graphics-cards/'
  }
  if (type === 'CPU') {
    if (/^AMD/i.test(name)) return 'https://www.amd.com/en/products/processors.html'
    return 'https://www.intel.com/content/www/us/en/products/details/processors.html'
  }
  if (type === 'Motherboard') {
    if (/Gigabyte/i.test(name)) return 'https://www.gigabyte.com/Motherboard'
    if (/MSI/i.test(name)) return 'https://www.msi.com/Motherboards'
    return 'https://www.asus.com/motherboards-components/motherboards/'
  }
  if (type === 'RAM') return /Corsair/i.test(name) ? 'https://www.corsair.com/us/en/c/memory' : 'https://www.kingston.com/en/memory'
  if (type === 'SSD') {
    if (/Samsung/i.test(name)) return 'https://semiconductor.samsung.com/consumer-storage/internal-ssd/'
    if (/TeamGroup T-Force Cardea A440 4 TB/i.test(name)) return 'https://www.teamgroupinc.com/en/product-detail/ssd/T-FORCE/cardea-a440/cardea-a440-TM8FPZ004T0C327/'
    if (/TeamGroup/i.test(name)) return 'https://www.teamgroupinc.com/en/product-category/ssd/'
    if (/Intel/i.test(name)) return 'https://www.intel.com/content/www/us/en/products/details/memory-storage.html'
    return 'https://www.kingston.com/en/ssd'
  }
  if (type === 'PSU') {
    if (/Seasonic/i.test(name)) return 'https://seasonic.com/power-supplies/'
    if (/Asus.*Thor.*Platinum II/i.test(name)) return 'https://rog.asus.com/power-supply-units/rog-thor/rog-thor-1200p2-gaming-model/spec/'
    if (/Asus/i.test(name)) return 'https://rog.asus.com/power-supply-units/'
    return 'https://www.corsair.com/us/en/c/psu'
  }
  if (type === 'Cooler') return /Fractal/i.test(name) ? 'https://www.fractal-design.com/products/water-cooling/' : 'https://www.noctua.at/en/products/cpu-cooler-retail'
  if (/MSI/i.test(name)) return 'https://www.msi.com/PC-Components'
  if (/be quiet/i.test(name)) return 'https://www.bequiet.com/en/case'
  return 'https://www.fractal-design.com/products/cases/'
}

const benchmarkData = loadGpuPerGameFps()
const gpuTgp = new Map()
const gpuVram = new Map()
const ramCapacity = new Map()
const csvLines = fs.readFileSync('gpu_benchmarks.csv', 'utf8').trim().split(/\r?\n/)
const csvHeaders = csvLines.shift().split(',')
const gpuIndex = csvHeaders.indexOf('gpu')
const tgpIndex = csvHeaders.indexOf('gpu_tgp_w')
const vramIndex = csvHeaders.indexOf('vram_gb')
const ramIndex = csvHeaders.indexOf('ram')
const ramGbIndex = csvHeaders.indexOf('ram_gb')
for (const line of csvLines) {
  const fields = line.split(',')
  const value = fields[tgpIndex]
  if (fields[gpuIndex] && value && !gpuTgp.has(fields[gpuIndex])) gpuTgp.set(fields[gpuIndex], value)
  if (fields[gpuIndex] && fields[vramIndex] && !gpuVram.has(fields[gpuIndex])) gpuVram.set(fields[gpuIndex], fields[vramIndex])
  if (fields[ramIndex] && fields[ramGbIndex] && !ramCapacity.has(fields[ramIndex])) ramCapacity.set(fields[ramIndex], fields[ramGbIndex])
}
const componentGroups = [
  {field: 'gpu', type: 'GPU', prefix: 'benchmark-gpu', image: '/images/generated/gpu.webp'},
  {field: 'cpu', type: 'CPU', prefix: 'benchmark-cpu', image: '/images/generated/cpu.webp'},
  {field: 'motherboard', type: 'Motherboard', prefix: 'benchmark-motherboard', image: '/images/generated/motherboard.webp'},
  {field: 'ram', type: 'RAM', prefix: 'benchmark-ram', image: '/images/generated/ram.webp'},
  {field: 'storage', type: 'SSD', prefix: 'benchmark-ssd', image: '/images/generated/ssd.webp'},
  {field: 'power_supply', type: 'PSU', prefix: 'benchmark-psu', image: '/images/generated/psu.webp'},
  {field: 'cpu_cooler', type: 'Cooler', prefix: 'benchmark-cooler', image: '/images/generated/cooler.webp'},
  {field: 'case', type: 'Case', prefix: 'benchmark-case', image: '/images/generated/case.webp'}
]
function isGenericValue(group, name) {
  if (group.field === 'storage') return / and /i.test(name) || /^PCIe\s/i.test(name)
  if (group.field === 'ram') return /^\d+$/.test(name) || /^(?:L?P?DDR)\d/i.test(name)
  return false
}

const existingNames = new Set(products.flatMap(product => product.benchmarkNames || []))
const existingIds = new Set(products.map(product => product.id))
const benchmarkValues = field => field === 'gpu'
  ? benchmarkData.gpus.map(gpu => gpu.name)
  : benchmarkData.builds.map(build => build[field]).filter(Boolean)

function enrichSpecs(group, name, target) {
  const fields = target.specs || (target.specs = {})
  if (group.type === 'GPU') {
    if (gpuVram.has(name)) fields.Memory ||= `${gpuVram.get(name)} GB VRAM`
    if (gpuTgp.has(name)) fields['Graphics power'] ||= `${gpuTgp.get(name)} W`
  }
  if (group.type === 'PSU') {
    const output = name.match(/(\d{3,4})\s*W\b/i)?.[1] || name.match(/[-\s](\d{3,4})(?:\s|$)/)?.[1]
    if (output) fields.Output ||= `${Number(output).toLocaleString('en-US')} W`
    if (/Asus.*Thor.*Platinum II/i.test(name)) {
      fields.Efficiency ||= '80 PLUS Platinum'
      fields.Standard ||= 'ATX 3.0'
      fields.Format ||= 'ATX12V'
      fields['GPU connectors'] ||= '8 × 6+2-pin plus bundled 16-pin cable'
      fields.Dimensions ||= '190 × 150 × 86 mm'
    }
  }
  if (group.type === 'RAM') {
    const generation = name.match(/\b(?:L?P?DDR)\d\b/i)?.[0]?.toUpperCase()
    if (generation) fields.Generation ||= generation
    const kit = name.match(/(\d+)\s*[x×]\s*(\d+)\s*GB/i)
    if (kit) {
      fields.Capacity ||= `${Number(kit[1]) * Number(kit[2])} GB`
      fields.Kit ||= `${kit[1]} × ${kit[2]} GB`
    }
    if (!fields.Capacity && ramCapacity.has(name)) fields.Capacity = `${ramCapacity.get(name)} GB`
    if (!fields.Kit && fields.Capacity && /^\d+(?:\.\d+)? GB$/.test(fields.Capacity)) {
      const capacity = Number.parseFloat(fields.Capacity)
      if (capacity > 1 && capacity % 2 === 0) fields.Kit = `2 × ${capacity / 2} GB (benchmark capacity)`
    }
  }
  if (group.type === 'CPU') {
    let socket = null
    if (/Ryzen\s+[789]\s+(?:[35789]\d{3}|Z1)/i.test(name) || /Ryzen\s+3\s+\d{4}/i.test(name)) socket = /Ryzen\s+[3579]\s+(?:[789]\d{3}|Z1)/i.test(name) ? 'AM5' : 'AM4'
    if (/Ryzen\s+5\s+8600G/i.test(name)) socket = 'AM5'
    if (/A10-7850K/i.test(name)) socket = 'FM2+'
    if (/Athlon 3000G/i.test(name)) socket = 'AM4'
    if (/Pentium Gold G5400|Core i[3579]-6\d{3}/i.test(name)) socket = 'LGA1151'
    if (/Core i[3579]-1[234]\d{3}/i.test(name)) socket = 'LGA1700'
    else if (/Core i[3579]-[89]\d{3}/i.test(name)) socket = 'LGA1151'
    else if (/Core i[3579]-4\d{3}/i.test(name)) socket = 'LGA1150'
    else if (/Core i[3579]-3\d{3}/i.test(name)) socket = 'LGA1155'
    if (/i7-3720QM/i.test(name)) socket = 'rPGA988B'
    if (/i7-2637M/i.test(name)) socket = 'BGA1023'
    if (/i7-6700HQ|i7-6820HK/i.test(name)) socket = 'BGA1440'
    if (/Celeron 2970M/i.test(name)) socket = 'rPGA946B'
    if (/A12-9700P/i.test(name)) socket = 'FP4'
    if (/A10-5750M/i.test(name)) socket = 'FS1r2'
    if (/Ryzen Z1 Extreme/i.test(name)) socket = 'FP8'
    if (socket) fields.Socket ||= socket
  }
  if (group.type === 'Motherboard') {
    if (/(?:B650|X670|X870)/i.test(name)) {
      fields.Socket ||= 'AM5'
      fields['Memory slots'] ||= '4 × DDR5'
      fields['Board size'] ||= 'ATX'
    } else if (/(?:B550|X570)/i.test(name)) {
      fields.Socket ||= 'AM4'
      fields['Memory slots'] ||= '4 × DDR4'
      fields['Board size'] ||= /Godlike/i.test(name) ? 'E-ATX' : 'ATX'
    } else if (/Z790/i.test(name)) {
      fields.Socket ||= 'LGA1700'
      fields['Memory slots'] ||= '4 × DDR5'
      fields['Board size'] ||= 'ATX'
    } else if (/Z170/i.test(name)) {
      fields.Socket ||= 'LGA1151'
      fields['Memory slots'] ||= '4 × DDR4'
      fields['Board size'] ||= 'ATX'
    } else if (/Z97/i.test(name)) {
      fields.Socket = 'LGA1150'
      fields['Memory slots'] ||= '4 × DDR3'
      fields['Board size'] ||= 'ATX'
    } else if (/Maximus X Hero/i.test(name)) {
      fields.Socket ||= 'LGA1151'
      fields['Memory slots'] ||= '4 × DDR4'
      fields['Board size'] ||= 'ATX'
    }
    if (!fields.Chipset) fields.Chipset = name.match(/\b(X870E|X870|X670E|X570S|X570|B650|Z790|Z170|Z97)\b/i)?.[1]?.toUpperCase() || 'Not reported by benchmark source'
  }
  if (group.type === 'SSD') {
    const tb = name.match(/(\d+(?:\.\d+)?)\s*TB\b/i)?.[1]
    const gb = name.match(/(\d{3,4})\s*GB\b/i)?.[1]
    if (tb) fields.Capacity ||= `${tb} TB`
    else if (gb) fields.Capacity ||= `${gb} GB`
    if (/NVMe/i.test(name)) {
      fields.Interface ||= 'PCIe NVMe'
      fields.Format ||= 'M.2 2280'
    } else if (/SSD|Scorpio/i.test(name)) {
      fields.Interface ||= 'SATA'
    }
    if (/Samsung 990 Pro/i.test(name)) {
      fields.Interface ||= 'PCIe NVMe'
      fields.Format ||= 'M.2 2280'
    }
    if (/WD10JPVX/i.test(name)) fields.Capacity ||= '1 TB'
    if (/SSDMCEAC180B3/i.test(name)) fields.Capacity ||= '180 GB'
    if (/MZ-5PA256/i.test(name)) fields.Capacity ||= '256 GB'
  }
  if (group.type === 'Case') {
    if (/Define R5/i.test(name)) fields['Board size'] ||= 'ATX'
    else if (/Torrent|Silent Base 802|Prospect 700R/i.test(name)) fields['Board size'] ||= 'E-ATX'
  }
}

function markSourceLimited(group, target) {
  if (target.kind !== 'Benchmark reference') return
  target.specs['Data status'] = 'Source-limited'
  const unavailable = 'Not reported by benchmark source'
  const required = {
    GPU: {Memory: unavailable, 'Memory bus': unavailable, 'Graphics power': unavailable, 'Suggested system PSU': unavailable},
    CPU: {Cores: unavailable, Threads: unavailable, Memory: unavailable, 'Default TDP': unavailable},
    Motherboard: {Chipset: unavailable},
    RAM: {Capacity: unavailable, Kit: unavailable},
    SSD: {Format: unavailable},
    PSU: {Efficiency: unavailable, Format: unavailable},
    Case: {'GPU clearance': unavailable, 'Cooler height': unavailable, 'PSU format': unavailable},
    Cooler: {Height: unavailable, 'Selected sockets': unavailable}
  }[group.type] || {}
  for (const [key, value] of Object.entries(required)) target.specs[key] ||= value
}

for (const group of componentGroups) {
  for (const product of products.filter(item => item.id.startsWith(group.prefix + '-'))) {
    const target = specs[product.id] || (specs[product.id] = {})
    if (target.publication!=='hold') continue
    if (target.kind === 'Benchmark reference') target.source = sourceFor(group.type, product.name)
    enrichSpecs(group, product.name, target)
    markSourceLimited(group, target)
  }
}

let added = 0
for (const group of componentGroups) {
  for (const name of [...new Set(benchmarkValues(group.field))]) {
    if (isGenericValue(group, name)) continue
    if (existingNames.has(name)) continue
    const baseId = group.prefix + '-' + slugify(name)
    let id = baseId
    let suffix = 2
    while (existingIds.has(id)) id = `${baseId}-${suffix++}`
    existingIds.add(id)
    existingNames.add(name)
    products.push({
      id,
      type: group.type,
      name,
      shortSpec: `Benchmark reference ${group.type}. Confirm the exact model, variant and compatibility before buying.`,
      image: group.image,
      affiliateUrl: null,
      isSample: false,
      benchmarkNames: [name],
      legacyLabels: [name],
      imageKind: 'generated-category'
    })
    specs[id] = {
      kind: 'Benchmark reference', publication:'hold',
      specs: {
        'Benchmark name': name,
        'Catalog role': `${group.type} observed in the benchmark dataset`
      },
      use: `Observed in the Build by Task benchmark dataset. Use the manufacturer family page as a reference and verify the exact model and compatibility before buying.`,
      check: `Confirm the exact variant, compatibility, physical fit and current listing before ordering.`,
      source: sourceFor(group.type, name)
    }
    enrichSpecs(group, name, specs[id])
    markSourceLimited(group, specs[id])
    added++
  }
}

fs.writeFileSync(productsPath, JSON.stringify(products, null, 2) + '\n')
fs.writeFileSync(specsPath, JSON.stringify(specs, null, 2) + '\n')
console.log(`Added ${added} benchmark component products. Catalog now contains ${products.length} products.`)
