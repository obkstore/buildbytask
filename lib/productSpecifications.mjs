// Required specification fields by product category. A group is satisfied when
// at least one of its field names is present with a meaningful value.
export const requiredProductFields = {
  CPU: [['Socket'], ['Cores'], ['Threads'], ['Memory'], ['Default TDP', 'Processor base power', 'TDP']],
  GPU: [['Memory'], ['Memory bus'], ['Graphics power', 'Typical board power', 'TGP'], ['Suggested system PSU']],
  Motherboard: [['Socket'], ['Memory slots'], ['Board size', 'Motherboards'], ['Chipset']],
  RAM: [['Capacity'], ['Generation'], ['Kit']],
  SSD: [['Capacity'], ['Interface'], ['Format']],
  PSU: [['Output'], ['Efficiency'], ['Format']],
  Case: [['Board size', 'Motherboards'], ['GPU clearance'], ['Cooler height'], ['PSU format']],
  Cooler: [['Height'], ['Selected sockets']],
  Monitor: [['Panel'], ['Resolution'], ['Refresh'], ['Inputs']],
  Peripherals: [['Connection'], ['Includes']],
  Tools: [['Contents']],
  'External storage': [['Capacity'], ['Interface']],
  Laptop: [['Brand'], ['Model'], ['Processor'], ['Memory'], ['Storage'], ['Display'], ['Graphics'], ['Operating system']]
}

const unavailable = value => typeof value === 'string' && /^(not reported|unavailable|unknown|tbd\b|n\/a\b|pending\b|varies\b|listing dependent|not specified)/i.test(value.trim())

export function missingProductFields(product, detail, {allowSourceLimited = true} = {}) {
  const groups = requiredProductFields[product.type] || []
  const specs = detail?.specs || {}
  const missing = groups.filter(group => !group.some(field => {
    const value = specs[field]
    return typeof value === 'string' && value.trim()
  })).map(group => group.join(' or '))
  if (!allowSourceLimited || detail?.kind !== 'Benchmark reference') return missing
  return missing
}

export function isSourceLimited(detail) {
  return detail?.kind === 'Benchmark reference' || detail?.specs?.['Data status'] === 'Source-limited'
}

export function specificationStatus(product, detail) {
  const missing = missingProductFields(product, detail)
  if (!missing.length && !isSourceLimited(detail)) return 'complete'
  if (isSourceLimited(detail)) return 'source-limited'
  return 'incomplete'
}

export function fieldIsUnavailable(value) {
  return unavailable(value)
}

export function unavailableProductFields(product, detail) {
  if (isSourceLimited(detail)) return []
  return unavailableRequiredFields(product, detail)
}

export function unavailableRequiredFields(product, detail) {
  const specs = detail?.specs || {}
  return (requiredProductFields[product.type] || []).filter(group => {
    const values = group.map(field => specs[field]).filter(value => typeof value === 'string' && value.trim())
    return values.length > 0 && values.every(fieldIsUnavailable)
  })
    .map(group => group.join(' or '))
}
