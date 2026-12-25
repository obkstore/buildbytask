import { requiredProductFields, missingProductFields, unavailableRequiredFields, isSourceLimited } from './productSpecifications.mjs'

// A source URL is necessary, but cannot by itself confirm that a configuration exists.
export function publicationIssues(part, detail) {
  if (!detail) return ['missing specification record']
  const issues = [...missingProductFields(part,detail), ...unavailableRequiredFields(part,detail)]
  if(!Object.hasOwn(requiredProductFields,part.type)) issues.push('unrecognized category')
  if (!['Model','Model family','GPU family','Configuration'].includes(detail.kind) || isSourceLimited(detail)) issues.push('needs model review')
  if (!detail.use?.trim() || !detail.check?.trim()) issues.push('missing buying guidance')
  const source = URL.canParse(detail.source) && new URL(detail.source)
  if (!source || source.protocol !== 'https:' || source.username || source.password || source.pathname.length<5 ||
     /(?:^|\.)(?:amazon\.com|amzn\.to|parseshelf\.com|techpowerup\.com)$/i.test(source.hostname) ||
     /\/(?:all-series|laptops|motherboards|gpu-specs)\/?$/i.test(source.pathname)) issues.push('needs specific manufacturer source')
  const specs = detail.specs || {}
  if (/bestseller|popular amazon|amazon (rating|reviews|rank|asin)|stars? out of 5|observed in the .*benchmark/i.test(JSON.stringify([part.name,part.shortSpec,detail]))) issues.push('retailer or benchmark claim')
  if (part.type==='Laptop') {
    if (detail.kind!=='Configuration') issues.push('configuration required')
    if (specs.Model !== part.name) issues.push('model mismatch')
    if (/chromebook|pixelbook/i.test(part.name) && specs['Operating system']!=='ChromeOS') issues.push('ChromeOS mismatch')
    if (/MacBook/i.test(part.name) && specs['Operating system']!=='macOS') issues.push('macOS mismatch')
    const size = part.name.match(/(?:Air|Pro|Neo)\s+(\d\d)(?:-inch|\s)/i)
    if (size && Number(size[1])!==Math.floor(parseFloat(specs.Display))) issues.push('display mismatch')
    if (Object.values(specs).some(value=>/vary by|listing dependent|confirm exact|^check /i.test(value))) issues.push('placeholder specification')
  } else if (/\b(laptop|mobile|notebook)\b/i.test(part.name) || /^(BGA|FP\d)/i.test(specs.Socket)) issues.push('non-desktop component')
  return issues
}

export function published(part, detail) {
  if (detail?.kind==='Example' || detail?.publication==='hold') return false
  const issues=publicationIssues(part,detail)
  if (issues.length) throw Error('Cannot publish '+part.id+' — '+issues.join(', '))
  return true
}
