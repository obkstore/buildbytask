import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const outputRoot = resolve('out')

if (!existsSync(outputRoot)) {
  console.error('Static output is missing. Run npm run build first.')
  process.exit(1)
}

function filesUnder(directory) {
  const entries = readdirSync(directory, { withFileTypes: true })
  return entries.flatMap(entry => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? filesUnder(path) : [path]
  })
}

const files = filesUnder(outputRoot)
const htmlFiles = files.filter(file => file.endsWith('.html'))
const links = new Set()

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8')
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const value = match[1]
    if (value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/_next/')) {
      links.add(value.split('#')[0].split('?')[0])
    }
  }
}

function resolveOutputPath(urlPath) {
  if (urlPath === '/') return join(outputRoot, 'index.html')
  const cleanPath = urlPath.replace(/^\/+|\/+$/g, '')
  const directFile = join(outputRoot, cleanPath)
  if (existsSync(directFile) && statSync(directFile).isFile()) return directFile
  return join(outputRoot, cleanPath, 'index.html')
}

const missing = [...links]
  .filter(urlPath => !existsSync(resolveOutputPath(urlPath)))
  .sort()

console.log(`Checked ${htmlFiles.length} HTML files and ${links.size} local links/assets.`)
if (missing.length) {
  console.error('Missing local targets:')
  for (const path of missing) console.error(`- ${path}`)
  process.exit(1)
}

console.log(`Static output is valid at ${relative(process.cwd(), outputRoot) || '.'}.`)
