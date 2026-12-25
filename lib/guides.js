import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { cache } from 'react'
import { remark } from 'remark'
import remarkGfm from 'remark-gfm'
import remarkHtml from 'remark-html'
import { getPublicCatalog } from './catalog'
import { published } from './publication.mjs'
import { indexProducts, markerPattern, shoppingMarker } from './products.mjs'

const dir = path.join(process.cwd(), 'content')
const priority = ['gaming-ram', 'student-storage', 'programming-monitors', 'first-build']
const rank = slug => priority.includes(slug) ? priority.indexOf(slug) : priority.length
export const getGuides = cache(() => fs.readdirSync(dir).filter(name => name.endsWith('.md')).map(name => {
  const { data } = matter(fs.readFileSync(path.join(dir, name), 'utf8'))
  return { ...data, date: new Date(data.date).toISOString().slice(0, 10), slug: name.slice(0, -3) }
}).sort((a, b) => b.date.localeCompare(a.date) || rank(a.slug) - rank(b.slug) || a.title.localeCompare(b.title)))

export async function getSections(slug) {
  const { content } = matter(fs.readFileSync(path.join(dir, slug + '.md'), 'utf8'))
  const build = getPublicCatalog().builds.find(item => item.id === slug)
  return renderSections(build?.explanation ?? content)
}

export async function renderSections(content) {
  const products=indexProducts(JSON.parse(fs.readFileSync(path.join(process.cwd(),'src/generated/catalog-index.json'),'utf8')))
  const details=JSON.parse(fs.readFileSync(path.join(process.cwd(),'src/generated/productSpecs.json'),'utf8'))
  const sections = []
  const processor = remark().use(remarkGfm).use(remarkHtml)
  async function addText(value) {
    if (value.trim()) sections.push({ html: String(await processor.process(value)) })
  }
  const button = markerPattern()
  let start = 0
  for (const match of content.matchAll(button)) {
    await addText(content.slice(start, match.index))
    const item=shoppingMarker(products,match)
    const part=products.byId.get(match[1]) || products.byLabel.get(match[1])
    if (part && published(part,details[part.id])) sections.push(item)
    start = match.index + match[0].length
  }
  await addText(content.slice(start))
  return sections
}

