export const labels = {
  Laptop:'Laptops', CPU:'Processors', GPU:'Graphics cards', RAM:'Memory', SSD:'Solid state drives',
  Motherboard:'Motherboards', Cooler:'CPU coolers', PSU:'Power supplies', Case:'Cases',
  Monitor:'Monitors', Peripherals:'Peripherals', Tools:'Tools', 'External storage':'External storage'
}

const normalize = value => value.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')

// Stable ties keep the catalog's default order. A model name beats a mention in a spec.
export function rankedMatches(items, query, fields) {
  const terms = query.split(/\s+/).map(normalize).filter(Boolean)
  if (!terms.length) return [...items]
  const phrase = terms.join('')
  const wantsLaptop = terms.includes('laptop') || terms.includes('laptops')
  const matches = []
  for (const item of items) {
    const [name, type, description] = fields(item)
    const title = normalize(name)
    const text = [title, type==='Laptop'?'laptops':normalize(type), normalize(description)].join(' ')
    if (!terms.every(term => text.includes(term))) continue
    let score = 0
    if (title === phrase) score = 5
    else if (wantsLaptop && type === 'Laptop') score = 4
    else if (title.includes(phrase)) score = 3
    else if (terms.every(term => title.includes(term))) score = 2
    matches.push({item, score})
  }
  return matches.sort((a,b) => b.score - a.score).map(match => match.item)
}

export function searchProducts(products, query, sort='') {
  const matches = rankedMatches(products, query, p => [
    p.name, p.type,
    [labels[p.type], ...Object.entries(p.specs).map(([key,value]) => value+' '+key), p.use].join(' ')
  ])
  if (sort === 'name') matches.sort((a,b) => a.name.localeCompare(b.name,'en-US',{numeric:true}))
  else if (!query.trim()) matches.sort((a,b) =>
    Number(a.kind==='Example') - Number(b.kind==='Example') ||
    Number(a.image.startsWith('/images/placeholders/')) - Number(b.image.startsWith('/images/placeholders/')) ||
    Number(a.isSample) - Number(b.isSample))
  return matches
}
