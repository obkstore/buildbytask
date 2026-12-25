// Homepage placement is separate from a plan's workload advice and part mappings.
const starterIds = new Set(['study-build', 'first-build'])
export function isStarter(build) {
  return starterIds.has(build.id)
}

export function categoryMembers(builds, categoryId) {
  return builds.filter(b => !isStarter(b) && b.categoryIds.includes(categoryId))
}

export function groupFor(build) {
  if (!build.benchmarkBuildId) return 'Build plans'
  return /reuse/i.test(build.budgetTier) ? 'Reuse and upgrade' : 'Test systems'
}

export function capacity(part) {
  if (part.type !== 'RAM') return null
  const spec = part.name + ' ' + part.shortSpec
  const kit = spec.match(/(\d+)\s*[x×]\s*(\d+)\s*GB/i)
  return kit ? Number(kit[1]) * Number(kit[2]) : Number(spec.match(/(\d+)\s*GB/i)?.[1]) || null
}

export function changePart(parts, part) {
  if (parts.some(p => p.id === part.id)) return parts
  const slot = parts.findIndex(p => p.type === part.type)
  if (slot < 0 || part.type === 'SSD') return [...parts, part]
  return parts.map((p,i) => i === slot ? part : p)
}

export function planGroups(builds) {
  return ['Build plans','Reuse and upgrade','Test systems'].map(name => ({
    name, items: builds.filter(b => groupFor(b) === name)
  })).filter(group => group.items.length)
}

// An explicit conflict is actionable. Missing specifications never count as a pass.
export function compatibilityWarnings(parts) {
  const warnings = []
  const selected = type => parts.find(p => p.type === type)
  const valueOf = (part, keys) => {
    if (!part) return ''
    const fields = Object.entries(part.specs || {})
    const found = fields.find(([key]) => keys.some(candidate => key.toLowerCase() === candidate.toLowerCase()))
    return found ? String(found[1]) : ''
  }
  const numberOfWatts = value => Number(String(value).replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*W\b/i)?.[1]) || null
  const socketOf = value => String(value).match(/\b(AM[345]|LGA\s*\d{4,5}|BGA\s*\d+|rPGA\s*\d+[A-Z]*|FP[48]|FS1r2|FM2\+)(?![a-z0-9])/i)?.[1].replace(/\s/g, '').toUpperCase() || null
  const memoryGeneration = value => String(value).match(/\bDDR[345]\b/i)?.[0].toUpperCase() || null
  const formFactor = value => String(value).match(/\b(E-ATX|ATX|microATX|Mini-ITX)\b/i)?.[1].toLowerCase() || null
  const formFactorRank = { 'mini-itx': 1, 'microatx': 2, 'atx': 3, 'e-atx': 4 }
  const cpu = selected('CPU')
  const board = selected('Motherboard')
  const ram = selected('RAM')
  const gpu = selected('GPU')
  const psu = selected('PSU')
  const computerCase = selected('Case')
  const socket = part => socketOf(valueOf(part, ['Socket'])) || socketOf(part?.name+' '+part?.shortSpec)
  const cpuSocket = socket(cpu)
  const boardSocket = socket(board)
  if (cpuSocket && boardSocket && cpuSocket !== boardSocket) warnings.push('Check processor socket — '+cpuSocket+' and '+boardSocket+' conflict.')
  if (cpu && board && (!cpuSocket || !boardSocket)) warnings.push('Compatibility unverified — CPU or motherboard socket data is missing.')
  const ramGeneration = memoryGeneration(valueOf(ram, ['Generation', 'Memory'])) || memoryGeneration(ram?.name+' '+ram?.shortSpec)
  const boardMemory = memoryGeneration(valueOf(board, ['Memory slots', 'Memory'])) || memoryGeneration(board?.name+' '+board?.shortSpec)
  if (ramGeneration && boardMemory && ramGeneration !== boardMemory) warnings.push('Check memory generation — '+ramGeneration+' and '+boardMemory+' conflict.')
  if (ram && board && (!ramGeneration || !boardMemory)) warnings.push('Memory compatibility unverified — RAM or motherboard generation data is missing.')
  const boardSize = formFactor(valueOf(board, ['Board size'])) || formFactor(board?.shortSpec)
  const caseSize = formFactor(valueOf(computerCase, ['Board size', 'Supported boards', 'Motherboards'])) || formFactor(computerCase?.shortSpec)
  if (board && computerCase && boardSize && caseSize && (formFactorRank[caseSize] || 0) < (formFactorRank[boardSize] || 0)) {
    warnings.push('Case fit conflict — '+boardSize+' motherboard does not fit the listed '+caseSize+' case.')
  }
  const gpuPower = numberOfWatts(valueOf(gpu, ['Typical board power', 'Graphics power', 'GPU power', 'Total board power', 'TGP']))
  const cpuPower = numberOfWatts(valueOf(cpu, ['Default TDP', 'Processor base power', 'Base power']))
  const psuPower = numberOfWatts(valueOf(psu, ['Output', 'Wattage', 'Power']))
  const suggestedPsu = numberOfWatts(valueOf(gpu, ['Suggested system PSU', 'Recommended PSU']))
  if (gpu && psu && suggestedPsu && psuPower && psuPower < suggestedPsu) {
    warnings.push('Power-supply risk — the listed PSU is '+psuPower+' W and the GPU reference calls for '+suggestedPsu+' W or more.')
  } else if (gpu && psu && gpuPower && cpuPower && psuPower && gpuPower + cpuPower >= psuPower) {
    warnings.push('Power-supply risk — CPU and GPU reference power already totals '+(gpuPower + cpuPower)+' W against a '+psuPower+' W PSU, before the rest of the system.')
  } else if (gpu && psu && (!gpuPower || !psuPower)) {
    warnings.push('Power compatibility unverified — GPU or PSU wattage data is missing.')
  }
  return warnings
}

export function compatibilityNotes(parts) {
  if (!parts.length) return []
  return ['The checker covers socket, memory generation, case size and obvious PSU limits. Bottleneck estimates still require a workload, resolution and settings.']
}
