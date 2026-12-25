export const resolutions = ['1080p', '1440p', '4K']

export function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value
}
export function safeLink(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch {
    return false
  }
}
export function performanceState(record, sampleContext = false) {
  const hasNumber = typeof record?.fps === 'number' && Number.isFinite(record.fps) && record.fps >= 0
  const verified = record?.status === 'verified' && !!record.source?.trim() &&
    safeLink(record.sourceUrl) && validDate(record.lastVerified) && !sampleContext
  // Incomplete verification must never silently become a real measurement.
  const showNumber = hasNumber && (verified || record.status === 'placeholder')
  const fps = showNumber ? record.fps : null
  let label = 'Data coming soon'
  if (fps !== null) {
    label = fps >= 100 ? 'High refresh 100+' : fps >= 60 ? 'Smooth 60+' : 'Not recommended'
  }
  return { fps, label, verified, isSample: !verified }
}
export function verifiedApp(app, assessment) {
  return app.status === 'verified' && assessment?.status === 'verified' &&
    safeLink(app.sourceUrl) && validDate(app.lastVerified) &&
    !!app.minRequirements && !!app.recommendedRequirements
}

