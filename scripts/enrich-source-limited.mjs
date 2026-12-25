import fs from 'node:fs'

const productsPath = 'content/data/products.json'
const specsPath = 'content/data/productSpecs.json'
const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'))
const details = JSON.parse(fs.readFileSync(specsPath, 'utf8'))

const productByName = new Map(products.map(product => [product.name, product]))
const isUnavailable = value => !value || /^(not reported|unavailable|unknown)/i.test(String(value).trim())

function update(name, fields, source) {
  const product = productByName.get(name)
  if (!product || details[product.id]?.publication!=='hold') return false
  const detail = details[product.id] || (details[product.id] = {kind: 'Benchmark reference', specs: {}})
  detail.specs ||= {}
  for (const [key, value] of Object.entries(fields)) if (isUnavailable(detail.specs[key])) detail.specs[key] = value
  if (source) detail.specs['Reference source'] = source
  detail.specs['Data status'] = 'Manufacturer-reference-enriched'
  return true
}

function applyRules(type, rules) {
  let count = 0
  for (const product of products.filter(item => item.type === type)) {
    const rule = rules.find(item => item.pattern.test(product.name))
    if (rule && update(product.name, rule.fields, rule.source)) count++
  }
  return count
}

const gpu = (pattern, memory, bus, power, psu, source = 'https://www.techpowerup.com/gpu-specs/') => ({
  pattern, source, fields: {Memory: memory, 'Memory bus': bus, 'Graphics power': power, 'Suggested system PSU': psu}
})

const gpuRules = [
  gpu(/RTX 4090 Laptop GPU/i, '16 GB GDDR6', '256-bit', '150 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/RTX 4080 Laptop GPU/i, '12 GB GDDR6', '192-bit', '150 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/RTX 4070 Laptop GPU/i, '8 GB GDDR6', '128-bit', '115 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/RTX 4060 Laptop GPU/i, '8 GB GDDR6', '128-bit', '115 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/RTX 4050 Laptop GPU/i, '6 GB GDDR6', '96-bit', '115 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GTX 1070 Laptop GPU/i, '8 GB GDDR5', '256-bit', '115 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GTX 1060 Laptop GPU/i, '6 GB GDDR5', '192-bit', '80 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GTX 980M/i, '8 GB GDDR5', '256-bit', '122 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GTX 970M/i, '6 GB GDDR5', '192-bit', '81 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GTX 960M/i, '4 GB GDDR5', '128-bit', '60 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GTX 880M/i, '8 GB GDDR5', '256-bit', '122 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GTX 870M/i, '6 GB GDDR5', '192-bit', '100 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GTX 860M/i, '4 GB GDDR5', '128-bit', '75 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GTX 850M/i, '4 GB GDDR5', '128-bit', '45 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GTX 780M/i, '4 GB GDDR5', '256-bit', '122 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GT 750M/i, '4 GB GDDR5 or DDR3, variant dependent', '128-bit', '50 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GT 740M/i, '2 GB GDDR5 or DDR3, variant dependent', '128-bit', '33 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GT 640M/i, '2 GB GDDR5 or DDR3, variant dependent', '128-bit', '32 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GTX 770M/i, '3 GB GDDR5', '192-bit', '75 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GTX 765M/i, '2 GB GDDR5', '128-bit', '65 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/GT 720M/i, '2 GB DDR3', '64-bit', '33 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/940MX/i, '2 or 4 GB GDDR5 or DDR3, variant dependent', '64-bit', '23 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/920M/i, '2 GB DDR3', '64-bit', '25 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/R7 M440/i, '4 GB GDDR5', '64-bit', '50 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/RTX 5090/i, '32 GB GDDR7', '512-bit', '575 W', '1,000 W'),
  gpu(/RTX 5080/i, '16 GB GDDR7', '256-bit', '360 W', '850 W'),
  gpu(/RTX 5070 Ti/i, '16 GB GDDR7', '256-bit', '300 W', '750 W'),
  gpu(/RTX 5070/i, '12 GB GDDR7', '192-bit', '250 W', '650 W'),
  gpu(/RTX 5060 Ti/i, '8 or 16 GB GDDR7, variant dependent', '128-bit', '180 W', '600 W'),
  gpu(/RTX 5060/i, '8 GB GDDR7', '128-bit', '145 W', '550 W'),
  gpu(/RTX 5050/i, '8 GB GDDR6', '128-bit', '130 W', '550 W'),
  gpu(/RTX 4090/i, '24 GB GDDR6X', '384-bit', '450 W', '850 W'),
  gpu(/RTX 4080 SUPER/i, '16 GB GDDR6X', '256-bit', '320 W', '750 W'),
  gpu(/RTX 4080/i, '16 GB GDDR6X', '256-bit', '320 W', '750 W'),
  gpu(/RTX 4070 Ti SUPER/i, '16 GB GDDR6X', '256-bit', '285 W', '700 W'),
  gpu(/RTX 4070 Ti/i, '12 GB GDDR6X', '192-bit', '285 W', '700 W'),
  gpu(/RTX 4070 SUPER/i, '12 GB GDDR6X', '192-bit', '220 W', '650 W'),
  gpu(/^Nvidia GeForce RTX 4070$/i, '12 GB GDDR6X', '192-bit', '200 W', '650 W', 'https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4070-family/'),
  gpu(/RTX 4060 Ti/i, '8 or 16 GB GDDR6, variant dependent', '128-bit', '160 W', '550 W'),
  gpu(/RTX 4060/i, '8 GB GDDR6', '128-bit', '115 W', '550 W'),
  gpu(/RTX 3050 6 GB/i, '6 GB GDDR6', '96-bit', '70 W', '450 W'),
  gpu(/RTX 3050/i, '8 GB GDDR6', '128-bit', '130 W', '550 W'),
  gpu(/RTX 3090 Ti/i, '24 GB GDDR6X', '384-bit', '450 W', '850 W'),
  gpu(/RTX 3090/i, '24 GB GDDR6X', '384-bit', '350 W', '750 W'),
  gpu(/RTX 3080 Ti/i, '12 GB GDDR6X', '384-bit', '350 W', '750 W'),
  gpu(/RTX 3080/i, '10 GB GDDR6X', '320-bit', '320 W', '750 W'),
  gpu(/RTX 3070 Ti/i, '8 GB GDDR6X', '256-bit', '290 W', '750 W'),
  gpu(/RTX 3070/i, '8 GB GDDR6', '256-bit', '220 W', '650 W'),
  gpu(/RTX 3060 Ti/i, '8 GB GDDR6', '256-bit', '200 W', '600 W'),
  gpu(/RTX 3060/i, '12 GB GDDR6', '192-bit', '170 W', '550 W'),
  gpu(/RTX 2080 Ti/i, '11 GB GDDR6', '352-bit', '250 W', '650 W'),
  gpu(/RTX 2080 SUPER/i, '8 GB GDDR6', '256-bit', '250 W', '650 W'),
  gpu(/RTX 2080/i, '8 GB GDDR6', '256-bit', '215 W', '650 W'),
  gpu(/RTX 2070 SUPER/i, '8 GB GDDR6', '256-bit', '215 W', '650 W'),
  gpu(/RTX 2070/i, '8 GB GDDR6', '256-bit', '175 W', '550 W'),
  gpu(/RTX 2060 SUPER/i, '8 GB GDDR6', '256-bit', '175 W', '550 W'),
  gpu(/RTX 2060/i, '6 GB GDDR6', '192-bit', '160 W', '500 W'),
  gpu(/GTX 1080 Ti/i, '11 GB GDDR5X', '352-bit', '250 W', '600 W'),
  gpu(/GTX 1080/i, '8 GB GDDR5X', '256-bit', '180 W', '500 W'),
  gpu(/GTX 1070 Ti/i, '8 GB GDDR5', '256-bit', '180 W', '500 W'),
  gpu(/GTX 1070/i, '8 GB GDDR5', '256-bit', '150 W', '500 W'),
  gpu(/GTX 1060/i, '6 GB GDDR5', '192-bit', '120 W', '400 W'),
  gpu(/GTX 1050 Ti/i, '4 GB GDDR5', '128-bit', '75 W', '300 W'),
  gpu(/GTX 1050/i, '2 GB GDDR5', '128-bit', '75 W', '300 W'),
  gpu(/GTX 1650 SUPER/i, '4 GB GDDR6', '128-bit', '100 W', '350 W'),
  gpu(/GTX 1650/i, '4 GB GDDR5', '128-bit', '75 W', '300 W'),
  gpu(/GTX 1660 SUPER/i, '6 GB GDDR6', '192-bit', '125 W', '450 W'),
  gpu(/GTX 1660/i, '6 GB GDDR5', '192-bit', '120 W', '450 W'),
  gpu(/GTX 980 Ti/i, '6 GB GDDR5', '384-bit', '250 W', '600 W'),
  gpu(/GTX 980/i, '4 GB GDDR5', '256-bit', '165 W', '500 W'),
  gpu(/GTX 970/i, '4 GB GDDR5', '256-bit', '145 W', '500 W'),
  gpu(/GTX 960/i, '2 GB GDDR5', '128-bit', '120 W', '450 W'),
  gpu(/GTX 780 Ti/i, '3 GB GDDR5', '384-bit', '250 W', '600 W'),
  gpu(/GTX 780/i, '3 GB GDDR5', '384-bit', '250 W', '600 W'),
  gpu(/GTX 770/i, '2 or 4 GB GDDR5, variant dependent', '256-bit', '230 W', '600 W'),
  gpu(/GTX 760/i, '2 GB GDDR5', '256-bit', '170 W', '500 W'),
  gpu(/GTX 750 Ti/i, '2 GB GDDR5', '128-bit', '60 W', '300 W'),
  gpu(/GT 1030/i, '2 GB GDDR5', '64-bit', '30 W', '300 W'),
  gpu(/RX 9070 XT/i, '16 GB GDDR6', '256-bit', '304 W', '750 W', 'https://www.amd.com/en/products/graphics/desktops/radeon/9000-series/amd-radeon-rx-9070xt.html'),
  gpu(/RX 9070 GRE/i, '12 GB GDDR6', '192-bit', '220 W', '650 W'),
  gpu(/RX 9070/i, '16 GB GDDR6', '256-bit', '220 W', '650 W'),
  gpu(/RX 9060 XT/i, '8 or 16 GB GDDR6, variant dependent', '128-bit', '160 W', '550 W'),
  gpu(/RX 7900 XTX/i, '24 GB GDDR6', '384-bit', '355 W', '800 W'),
  gpu(/RX 7900 XT/i, '20 GB GDDR6', '320-bit', '315 W', '750 W'),
  gpu(/RX 7900 GRE/i, '16 GB GDDR6', '256-bit', '260 W', '700 W'),
  gpu(/RX 7800 XT/i, '16 GB GDDR6', '256-bit', '263 W', '700 W'),
  gpu(/RX 7700 XT/i, '12 GB GDDR6', '192-bit', '245 W', '700 W'),
  gpu(/RX 7600 XT/i, '16 GB GDDR6', '128-bit', '190 W', '550 W'),
  gpu(/RX 7600S/i, '8 GB GDDR6', '128-bit', '75 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/RX 7600/i, '8 GB GDDR6', '128-bit', '165 W', '550 W'),
  gpu(/RX 6950 XT/i, '16 GB GDDR6', '256-bit', '335 W', '850 W'),
  gpu(/RX 6900 XT/i, '16 GB GDDR6', '256-bit', '300 W', '850 W'),
  gpu(/RX 6800 XT/i, '16 GB GDDR6', '256-bit', '300 W', '750 W'),
  gpu(/RX 6800/i, '16 GB GDDR6', '256-bit', '250 W', '650 W'),
  gpu(/RX 6750 XT/i, '12 GB GDDR6', '192-bit', '250 W', '650 W'),
  gpu(/RX 6700 XT/i, '12 GB GDDR6', '192-bit', '230 W', '650 W'),
  gpu(/RX 6650 XT/i, '8 GB GDDR6', '128-bit', '176 W', '500 W'),
  gpu(/RX 6600 XT/i, '8 GB GDDR6', '128-bit', '160 W', '500 W'),
  gpu(/RX 6500 XT/i, '4 GB GDDR6', '64-bit', '107 W', '400 W'),
  gpu(/RX 6400/i, '4 GB GDDR6', '64-bit', '53 W', '350 W'),
  gpu(/RX 6600/i, '8 GB GDDR6', '128-bit', '132 W', '450 W'),
  gpu(/RX 5700 XT/i, '8 GB GDDR6', '256-bit', '225 W', '600 W'),
  gpu(/RX 5700/i, '8 GB GDDR6', '256-bit', '180 W', '550 W'),
  gpu(/RX 5600 XT/i, '6 GB GDDR6', '192-bit', '150 W', '500 W'),
  gpu(/RX 5500 XT/i, '4 or 8 GB GDDR6, variant dependent', '128-bit', '130 W', '450 W'),
  gpu(/RX 590/i, '8 GB GDDR5', '256-bit', '225 W', '550 W'),
  gpu(/RX 580/i, '8 GB GDDR5', '256-bit', '185 W', '500 W'),
  gpu(/RX 570/i, '4 or 8 GB GDDR5, variant dependent', '256-bit', '150 W', '450 W'),
  gpu(/RX 560D/i, '2 or 4 GB GDDR5, variant dependent', '128-bit', '80 W', '400 W'),
  gpu(/RX 560/i, '2 or 4 GB GDDR5, variant dependent', '128-bit', '80 W', '400 W'),
  gpu(/RX 550/i, '2 or 4 GB GDDR5, variant dependent', '128-bit', '50 W', '400 W'),
  gpu(/RX 480/i, '8 GB GDDR5', '256-bit', '150 W', '500 W'),
  gpu(/RX 470/i, '4 or 8 GB GDDR5, variant dependent', '256-bit', '120 W', '450 W'),
  gpu(/RX 460/i, '2 or 4 GB GDDR5, variant dependent', '128-bit', '75 W', '400 W'),
  gpu(/R9 M290X/i, '4 GB GDDR5', '256-bit', '100 W maximum laptop GPU power', 'Platform dependent'),
  gpu(/RX Vega 64/i, '8 GB HBM2', '2048-bit', '295 W', '750 W'),
  gpu(/RX Vega 56/i, '8 GB HBM2', '2048-bit', '210 W', '650 W'),
  gpu(/Radeon VII/i, '16 GB HBM2', '4096-bit', '300 W', '750 W'),
  gpu(/R9 Fury X/i, '4 GB HBM', '4096-bit', '275 W', '600 W'),
  gpu(/R9 Fury/i, '4 GB HBM', '4096-bit', '275 W', '600 W'),
  gpu(/R9 390X/i, '8 GB GDDR5', '512-bit', '275 W', '600 W'),
  gpu(/R9 390/i, '8 GB GDDR5', '512-bit', '275 W', '600 W'),
  gpu(/R9 380X/i, '4 GB GDDR5', '256-bit', '190 W', '500 W'),
  gpu(/R9 380/i, '4 GB GDDR5', '256-bit', '190 W', '500 W'),
  gpu(/R9 280X/i, '3 GB GDDR5', '384-bit', '250 W', '600 W'),
  gpu(/R9 290/i, '4 GB GDDR5', '512-bit', '275 W', '600 W'),
  gpu(/R7 512 Cores/i, '2 GB DDR3', '128-bit', '95 W', '400 W'),
  gpu(/R7 \(Bristol Ridge\)/i, 'System shared DDR4', 'System shared', 'Integrated in CPU', 'Platform dependent'),
  gpu(/Vega 11/i, 'System shared DDR4', 'System shared', 'Integrated in CPU', 'Platform dependent'),
  gpu(/Vega 8/i, 'System shared DDR4', 'System shared', 'Integrated in CPU', 'Platform dependent'),
  gpu(/Vega 3/i, 'System shared DDR4', 'System shared', 'Integrated in CPU', 'Platform dependent'),
  gpu(/HD 8650G/i, 'System shared DDR3', 'System shared', 'Integrated in CPU', 'Platform dependent'),
  gpu(/Radeon 780M/i, 'System shared DDR5 or LPDDR5X', 'System shared', 'Integrated in CPU', 'Platform dependent'),
  gpu(/Arc Pro B70/i, '32 GB GDDR6', '256-bit', '250 W', '600 W'),
  gpu(/Arc B580/i, '12 GB GDDR6', '192-bit', '190 W', '600 W'),
  gpu(/Arc A770/i, '16 GB GDDR6', '256-bit', '225 W', '600 W'),
  gpu(/Arc A750/i, '8 GB GDDR6', '256-bit', '225 W', '550 W'),
  gpu(/Arc A380/i, '6 GB GDDR6', '96-bit', '75 W', '450 W'),
  gpu(/UHD Graphics 630|UHD Graphics 610|HD Graphics 4000|HD Graphics 3000|HD Graphics 4600|Iris Pro Graphics 5200/i, 'System shared memory', 'System shared', 'Integrated in CPU', 'Platform dependent')
]

const cpuRule = (pattern, fields, source) => ({pattern, fields, source})
const cpuRules = [
  cpuRule(/Ryzen 7 5800X3D/i, {Cores:'8', Threads:'16', Socket:'AM4', Memory:'DDR4-3200', 'Default TDP':'105 W', 'Base clock':'3.4 GHz', 'Max boost':'Up to 4.5 GHz'}, 'https://www.amd.com/en/products/processors/desktops/ryzen/5000-series/amd-ryzen-7-5800X3D.html'),
  cpuRule(/Ryzen 7 3700X/i, {Cores:'8', Threads:'16', Socket:'AM4', Memory:'DDR4-3200', 'Default TDP':'65 W', 'Base clock':'3.6 GHz', 'Max boost':'Up to 4.4 GHz'}, 'https://www.amd.com/en/support/downloads/drivers.html/processors/ryzen/ryzen-3000-series/amd-ryzen-7-3700x.html'),
  cpuRule(/Athlon 3000G/i, {Cores:'2', Threads:'4', Socket:'AM4', Memory:'DDR4-2666', 'Default TDP':'35 W', 'Base clock':'3.5 GHz', 'Max boost':'3.5 GHz'}, 'https://www.amd.com/en/products/apu/amd-athlon-3000g'),
  cpuRule(/Ryzen 3 2200G/i, {Cores:'4', Threads:'4', Socket:'AM4', Memory:'DDR4-2933', 'Default TDP':'65 W', 'Base clock':'3.5 GHz', 'Max boost':'3.7 GHz'}, 'https://www.amd.com/en/products/apu/amd-ryzen-3-2200g'),
  cpuRule(/A12-9700P/i, {Cores:'4', Threads:'4', Socket:'FP4', Memory:'DDR4', 'Default TDP':'15 W', 'Base clock':'2.5 GHz', 'Max boost':'3.4 GHz'}, 'https://www.amd.com/en/support/downloads/drivers.html/processors/a-series/a12-series-apu-for-laptops/7th-gen-a12-9700p-apu.html'),
  cpuRule(/Ryzen 9 7940HS/i, {Cores:'8', Threads:'16', Socket:'FP7r2', Memory:'DDR5 or LPDDR5X', 'Default TDP':'35–54 W', 'Base clock':'4.0 GHz', 'Max boost':'Up to 5.2 GHz'}, 'https://www.amd.com/en/products/processors/laptop/ryzen/7000-series/amd-ryzen-9-7940hs.html'),
  cpuRule(/Ryzen Z1 Extreme/i, {Cores:'8', Threads:'16', Socket:'FP8', Memory:'LPDDR5X-7500', 'Default TDP':'9–30 W', 'Base clock':'3.3 GHz', 'Max boost':'Up to 5.1 GHz'}, 'https://www.amd.com/en/products/processors/handhelds/ryzen-z-series/z1-series/z1-extreme.html'),
  cpuRule(/A10-7850K/i, {Cores:'4', Threads:'4', Socket:'FM2+', Memory:'DDR3-2133', 'Default TDP':'95 W', 'Base clock':'3.7 GHz', 'Max boost':'4.0 GHz'}, 'https://www.amd.com/en/products/apu/amd-a10-7850k'),
  cpuRule(/A10-5750M/i, {Cores:'4', Threads:'4', Socket:'FS1r2', Memory:'DDR3L-1600', 'Default TDP':'35 W', 'Base clock':'2.5 GHz', 'Max boost':'3.5 GHz'}, 'https://www.amd.com/en/products/apu/amd-a10-5750m'),
  cpuRule(/Core i7-8700K/i, {Cores:'6', Threads:'12', Socket:'LGA1151', Memory:'DDR4-2666', 'Processor base power':'95 W', 'Base clock':'3.7 GHz', 'Max boost':'Up to 4.7 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/126684/intel-core-i78700k-processor-12m-cache-up-to-4-70-ghz/specifications.html'),
  cpuRule(/Core i3-9100/i, {Cores:'4', Threads:'4', Socket:'LGA1151', Memory:'DDR4-2400', 'Processor base power':'65 W', 'Base clock':'3.6 GHz', 'Max boost':'Up to 4.2 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/134870/intel-core-i39100-processor-6m-cache-up-to-4-20-ghz/specifications.html'),
  cpuRule(/Pentium Gold G5400/i, {Cores:'2', Threads:'4', Socket:'LGA1151', Memory:'DDR4-2400', 'Processor base power':'54 W', 'Base clock':'3.7 GHz', 'Max boost':'3.7 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/133372/intel-pentium-gold-g5400-processor-4m-cache-3-70-ghz/specifications.html'),
  cpuRule(/Core i7-3720QM/i, {Cores:'4', Threads:'8', Socket:'rPGA988B', Memory:'DDR3L-1600', 'Processor base power':'45 W', 'Base clock':'2.6 GHz', 'Max boost':'Up to 3.6 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/64893/intel-core-i73720qm-processor-6m-cache-up-to-3-60-ghz/specifications.html'),
  cpuRule(/Core i7-2637M/i, {Cores:'2', Threads:'4', Socket:'BGA1023', Memory:'DDR3-1333', 'Processor base power':'17 W', 'Base clock':'1.7 GHz', 'Max boost':'Up to 2.8 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/52233/intel-core-i72637m-processor-4m-cache-up-to-2-80-ghz/specifications.html'),
  cpuRule(/Core i7-6700HQ/i, {Cores:'4', Threads:'8', Socket:'BGA1440', Memory:'DDR4-2133', 'Processor base power':'45 W', 'Base clock':'2.6 GHz', 'Max boost':'Up to 3.5 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/88967/intel-core-i76700hq-processor-6m-cache-up-to-3-50-ghz/specifications.html'),
  cpuRule(/Celeron 2970M/i, {Cores:'2', Threads:'2', Socket:'rPGA946B', Memory:'DDR3L-1600', 'Processor base power':'37 W', 'Base clock':'2.2 GHz', 'Max boost':'2.2 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/81015/intel-celeron-processor-2970m-2m-cache-2-20-ghz/specifications.html'),
  cpuRule(/Core i9-14900K/i, {Cores:'24 (8P+16E)', Threads:'32', Socket:'LGA1700', Memory:'DDR5-5600 or DDR4-3200', 'Processor base power':'125 W', 'Maximum turbo power':'253 W', 'Base clock':'3.2 GHz', 'Max boost':'Up to 6.0 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/236773/intel-core-i9-processor-14900k-36m-cache-up-to-6-00-ghz/specifications.html'),
  cpuRule(/Core i9-9900K/i, {Cores:'8', Threads:'16', Socket:'LGA1151', Memory:'DDR4-2666', 'Processor base power':'95 W', 'Base clock':'3.6 GHz', 'Max boost':'Up to 5.0 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/186604/intel-core-i9-9900k-processor-16m-cache-up-to-5-00-ghz/specifications.html'),
  cpuRule(/Core i9-13900K/i, {Cores:'24 (8P+16E)', Threads:'32', Socket:'LGA1700', Memory:'DDR5-5600 or DDR4-3200', 'Processor base power':'125 W', 'Maximum turbo power':'253 W', 'Base clock':'3.0 GHz', 'Max boost':'Up to 5.8 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/230496/intel-core-i9-13900k-processor-36m-cache-up-to-5-80-ghz/specifications.html'),
  cpuRule(/Core i9-13900H/i, {Cores:'14 (6P+8E)', Threads:'20', Socket:'BGA1744', Memory:'DDR5-5200 or LPDDR5/x-6400', 'Processor base power':'45 W', 'Base clock':'2.6 GHz', 'Max boost':'Up to 5.4 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/230499/intel-core-i9-13900h-processor-24m-cache-up-to-5-40-ghz/specifications.html'),
  cpuRule(/Core i9-13950HX/i, {Cores:'24 (8P+16E)', Threads:'32', Socket:'BGA1964', Memory:'DDR5-5600', 'Processor base power':'55 W', 'Base clock':'2.2 GHz', 'Max boost':'Up to 5.5 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/232145/intel-core-i9-13950hx-processor-36m-cache-up-to-5-50-ghz/specifications.html'),
  cpuRule(/Core i9-13900HX/i, {Cores:'24 (8P+16E)', Threads:'32', Socket:'BGA1964', Memory:'DDR5-5600', 'Processor base power':'55 W', 'Base clock':'2.2 GHz', 'Max boost':'Up to 5.4 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/232141/intel-core-i9-13900hx-processor-36m-cache-up-to-5-40-ghz-specifications.html'),
  cpuRule(/Core i7-13700H/i, {Cores:'14 (6P+8E)', Threads:'20', Socket:'BGA1744', Memory:'DDR5-5200 or LPDDR5/x-6400', 'Processor base power':'45 W', 'Base clock':'2.4 GHz', 'Max boost':'Up to 5.0 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/232128/intel-core-i7-13700h-processor-24m-cache-up-to-5-00-ghz/specifications.html'),
  cpuRule(/Core i7-6700K/i, {Cores:'4', Threads:'8', Socket:'LGA1151', Memory:'DDR4-2133', 'Processor base power':'91 W', 'Base clock':'4.0 GHz', 'Max boost':'Up to 4.2 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/88195/intel-core-i76700k-processor-8m-cache-up-to-4-20-ghz/specifications.html'),
  cpuRule(/Core i7-4700MQ/i, {Cores:'4', Threads:'8', Socket:'rPGA946B', Memory:'DDR3L-1600', 'Processor base power':'47 W', 'Base clock':'2.4 GHz', 'Max boost':'Up to 3.4 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/75117/intel-core-i74700mq-processor-6m-cache-up-to-3-40-ghz/specifications.html'),
  cpuRule(/Core i7-4720HQ/i, {Cores:'4', Threads:'8', Socket:'BGA1364', Memory:'DDR3L-1600', 'Processor base power':'47 W', 'Base clock':'2.6 GHz', 'Max boost':'Up to 3.6 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/83504/intel-core-i74720hq-processor-6m-cache-up-to-3-60-ghz/specifications.html'),
  cpuRule(/Core i7-6820HK/i, {Cores:'4', Threads:'8', Socket:'BGA1440', Memory:'DDR4-2133', 'Processor base power':'45 W', 'Base clock':'2.7 GHz', 'Max boost':'Up to 3.6 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/88970/intel-core-i76820hk-processor-8m-cache-up-to-3-60-ghz-specifications.html'),
  cpuRule(/Core i7-3770K/i, {Cores:'4', Threads:'8', Socket:'LGA1155', Memory:'DDR3-1600', 'Processor base power':'77 W', 'Base clock':'3.5 GHz', 'Max boost':'Up to 3.9 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/65523/intel-core-i73770k-processor-8m-cache-up-to-3-90-ghz/specifications.html'),
  cpuRule(/Core i7-4750HQ/i, {Cores:'4', Threads:'8', Socket:'BGA1364', Memory:'DDR3L-1600', 'Processor base power':'47 W', 'Base clock':'2.0 GHz', 'Max boost':'Up to 3.2 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/75119/intel-core-i74750hq-processor-6m-cache-up-to-3-20-ghz/specifications.html'),
  cpuRule(/Core i5-4200M/i, {Cores:'2', Threads:'4', Socket:'rPGA946B', Memory:'DDR3L-1600', 'Processor base power':'37 W', 'Base clock':'2.5 GHz', 'Max boost':'Up to 3.1 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/76348/intel-core-i54200m-processor-3m-cache-up-to-3-10-ghz/specifications.html'),
  cpuRule(/Core i5-4340M/i, {Cores:'2', Threads:'4', Socket:'rPGA946B', Memory:'DDR3L-1600', 'Processor base power':'37 W', 'Base clock':'2.9 GHz', 'Max boost':'Up to 3.6 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/76349/intel-core-i54340m-processor-3m-cache-up-to-3-60-ghz/specifications.html'),
  cpuRule(/Core i7-4702MQ/i, {Cores:'4', Threads:'8', Socket:'rPGA946B', Memory:'DDR3L-1600', 'Processor base power':'37 W', 'Base clock':'2.2 GHz', 'Max boost':'Up to 3.2 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/75121/intel-core-i74702mq-processor-6m-cache-up-to-3-20-ghz/specifications.html'),
  cpuRule(/Core i9-12900H/i, {Cores:'14 (6P+8E)', Threads:'20', Socket:'BGA1744', Memory:'DDR5-4800 or DDR4-3200', 'Processor base power':'45 W', 'Base clock':'2.5 GHz', 'Max boost':'Up to 5.0 GHz'}, 'https://www.intel.com/content/www/us/en/products/sku/132228/intel-core-i912900h-processor-24m-cache-up-to-5-00-ghz/specifications.html')
]

const psuRules = [
  [/Kolink Regulator Gold/i, {Output:'1,200 W', Efficiency:'80 PLUS Gold', Format:'ATX12V', Standard:'ATX 3.0'}, 'https://kolink.eu/Home/psu-1/regulator-series.html'],
  [/Seasonic Prime PX-750/i, {Output:'750 W', Efficiency:'80 PLUS Platinum', Format:'ATX12V', Standard:'ATX 2.4'}, 'https://seasonic.com/prime-px/'],
  [/Super Flower Leadex Gold 750 W/i, {Output:'750 W', Efficiency:'80 PLUS Gold', Format:'ATX12V', Standard:'ATX 2.4'}, 'https://www.super-flower.com.tw/products-detail/LIII-G/'],
  [/Asus ROG Thor Platinum II 1200 W/i, {Output:'1,200 W', Efficiency:'80 PLUS Platinum', Format:'ATX12V', Standard:'ATX 3.0'}, 'https://rog.asus.com/power-supply-units/rog-thor/rog-thor-1200p2-gaming-model/spec/']
]

const motherboardRules = [
  [/MSI MAG X870E Tomahawk Max/i, {Socket:'AM5', 'Memory slots':'4 × DDR5', 'Board size':'ATX', Chipset:'X870E', 'PCI Express':'PCIe 5.0 x16'}, 'https://www.msi.com/Motherboard/MAG-X870E-TOMAHAWK-MAX-WIFI/Specification'],
  [/MSI MPG X570S Carbon Max WiFi/i, {Socket:'AM4', 'Memory slots':'4 × DDR4', 'Board size':'ATX', Chipset:'X570S'}, 'https://www.msi.com/Motherboard/MPG-X570S-CARBON-MAX-WIFI/Specification'],
  [/Asus ROG Maximus X Hero/i, {Socket:'LGA1151', 'Memory slots':'4 × DDR4', 'Board size':'ATX', Chipset:'Z370'}, 'https://rog.asus.com/motherboards/rog-maximus/rog-maximus-x-hero-model/spec/'],
  [/MSI MEG X570 Godlike/i, {Socket:'AM4', 'Memory slots':'4 × DDR4', 'Board size':'E-ATX', Chipset:'X570'}, 'https://www.msi.com/Motherboard/MEG-X570-GODLIKE/Specification'],
  [/Gigabyte Z790 Gaming X AX/i, {Socket:'LGA1700', 'Memory slots':'4 × DDR5', 'Board size':'ATX', Chipset:'Z790'}, 'https://www.gigabyte.com/Motherboard/Z790-GAMING-X-AX/support'],
  [/Asus ROG Strix Z790-F/i, {Socket:'LGA1700', 'Memory slots':'4 × DDR5', 'Board size':'ATX', Chipset:'Z790'}, 'https://rog.asus.com/motherboards/rog-strix/rog-strix-z790-f-gaming-wifi-model/spec/'],
  [/Asus Z170-Deluxe/i, {Socket:'LGA1151', 'Memory slots':'4 × DDR4', 'Board size':'ATX', Chipset:'Z170'}, 'https://www.asus.com/supportonly/z170-deluxe/helpdesk_manual/'],
  [/Asus Z170-A/i, {Socket:'LGA1151', 'Memory slots':'4 × DDR4', 'Board size':'ATX', Chipset:'Z170'}, 'https://www.asus.com/supportonly/z170-a/helpdesk_manual/'],
  [/Asus Z97-Deluxe/i, {Socket:'LGA1150', 'Memory slots':'4 × DDR3', 'Board size':'ATX', Chipset:'Z97'}, 'https://www.asus.com/supportonly/z97-deluxe/helpdesk_manual/'],
  [/Gigabyte X670E Master/i, {Socket:'AM5', 'Memory slots':'4 × DDR5', 'Board size':'E-ATX', Chipset:'X670E'}, 'https://www.gigabyte.com/Motherboard/X670E-AORUS-MASTER-rev-10/support']
]

const gpuCount = applyRules('GPU', gpuRules)
const cpuCount = applyRules('CPU', cpuRules)
let psuCount = 0
for (const product of products.filter(item => item.type === 'PSU')) {
  const rule = psuRules.find(([pattern]) => pattern.test(product.name))
  if (rule && update(product.name, rule[1], rule[2])) psuCount++
}
let motherboardCount = 0
for (const product of products.filter(item => item.type === 'Motherboard')) {
  const rule = motherboardRules.find(([pattern]) => pattern.test(product.name))
  if (rule && update(product.name, rule[1], rule[2])) {
    details[product.id].source = rule[2]
    motherboardCount++
  }
}

for (const product of products.filter(item => item.type === 'CPU')) {
  const fields = details[product.id]?.specs || {}
  if (/^Not reported/i.test(fields['Default TDP'] || '') && fields['Processor base power']) delete fields['Default TDP']
  if (/^Not reported/i.test(fields['Processor base power'] || '') && fields['Default TDP']) delete fields['Processor base power']
}

fs.writeFileSync(specsPath, JSON.stringify(details, null, 2) + '\n')
console.log(`Enriched ${gpuCount} GPUs, ${cpuCount} CPUs, ${psuCount} PSUs and ${motherboardCount} motherboards.`)
