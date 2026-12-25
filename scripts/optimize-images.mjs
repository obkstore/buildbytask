import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const generated = path.join(root, 'public', 'images', 'generated')
const sourceExtensions = new Set(['.js', '.jsx', '.mjs', '.md', '.json', '.txt'])
const files = []

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (['node_modules', 'out', '.next', '.git'].includes(entry.name)) continue
    const file = path.join(directory, entry.name)
    if (entry.isDirectory()) walk(file)
    else if (sourceExtensions.has(path.extname(file))) files.push(file)
  }
}

walk(root)

for (const name of fs.readdirSync(generated)) {
  if (!name.endsWith('.png')) continue
  const input = path.join(generated, name)
  const output = path.join(generated, name.replace(/\.png$/i, '.webp'))
  await sharp(input).webp({ quality: 82, effort: 4 }).toFile(output)
  for (const file of files) {
    const before = fs.readFileSync(file, 'utf8')
    const after = before.replaceAll(`/images/generated/${name}`, `/images/generated/${path.basename(output)}`)
    if (after !== before) fs.writeFileSync(file, after)
  }
  fs.rmSync(input)
  console.log(`${name} -> ${path.basename(output)}`)
}
