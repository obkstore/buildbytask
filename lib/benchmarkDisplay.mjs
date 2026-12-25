const filterFields = ['game', 'gpu', 'resolution', 'preset', 'upscaling', 'frameGeneration', 'testBench', 'kind']

export const gameChoices = records => [...new Set(records.filter(row => row.type === 'game').map(row => row.game))].sort((a, b) => a.localeCompare(b, 'en-US'))

const matches = (row, filters, except = '') => {
  if (except !== 'game' && filters.game && row.game !== filters.game) return false
  if (except !== 'gpu' && filters.gpu && row.gpu !== filters.gpu) return false
  if (except !== 'resolution' && filters.resolution && row.resolution !== filters.resolution) return false
  if (except !== 'preset' && filters.preset && row.preset !== filters.preset) return false
  if (except !== 'upscaling' && filters.upscaling && row.upscaling !== filters.upscaling) return false
  if (except !== 'frameGeneration' && filters.frameGeneration && String(Boolean(row.frameGeneration)) !== filters.frameGeneration) return false
  if (except !== 'testBench' && filters.testBench && row.testBench !== filters.testBench) return false
  if (except !== 'kind' && filters.kind && filters.kind !== 'all' && row.evidence !== filters.kind) return false
  return true
}

export const filterDisplayRows = (records, filters) => {
  const query = String(filters.q || '').trim().toLowerCase()
  return records.filter(row => {
    if (row.type !== 'game') return false
    if (query && ![row.game, row.gpu, row.cpu, row.testBench, row.resolution, row.preset, row.upscaling].join(' ').toLowerCase().includes(query)) return false
    return matches(row, filters)
  }).sort((a, b) => filters.sort === 'game' ? a.game.localeCompare(b.game, 'en-US') : (b.avgFps || 0) - (a.avgFps || 0))
}

export const availableChoices = (records, filters) => ({
  game: gameChoices(records),
  gpu: [...new Set(records.filter(row => row.type === 'game' && matches(row, filters, 'gpu')).map(row => row.gpu))].sort((a, b) => a.localeCompare(b, 'en-US', {numeric: true})),
  resolution: [...new Set(records.filter(row => row.type === 'game' && matches(row, filters, 'resolution')).map(row => row.resolution))].sort(),
  preset: [...new Set(records.filter(row => row.type === 'game' && matches(row, filters, 'preset')).map(row => row.preset))].sort(),
  upscaling: [...new Set(records.filter(row => row.type === 'game' && matches(row, filters, 'upscaling')).map(row => row.upscaling).filter(Boolean))].sort(),
  testBench: [...new Set(records.filter(row => row.type === 'game' && matches(row, filters, 'testBench')).map(row => row.testBench).filter(Boolean))].sort()
})

export const sanitizeFilters = (records, filters, gameChanged = false) => {
  const next = {...filters}
  if (gameChanged) next.kind = 'all'
  for (const field of filterFields) {
    if (field === 'kind' && next.kind === 'all') continue
    if (!next[field]) continue
    if (!records.some(row => row.type === 'game' && matches(row, next, field))) next[field] = ''
  }
  return next
}

export const comparisonDifferenceFields = rows => [
  ['game', 'game'], ['gameVersion', 'game version'], ['resolution', 'resolution'], ['preset', 'preset'],
  ['upscaling', 'upscaling'], ['frameGeneration', 'frame generation'], ['cpu', 'CPU'], ['testBench', 'test bench']
].filter(([field]) => new Set(rows.map(row => String(row[field] ?? 'Not listed'))).size > 1).map(([, label]) => label)
