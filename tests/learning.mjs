import assert from 'node:assert/strict'
import fs from 'node:fs'
import { getPublicCatalog } from '../lib/catalog.js'
const catalog=getPublicCatalog()
const learning=JSON.parse(fs.readFileSync('content/data/learning.json','utf8'))
const read=path=>fs.readFileSync('out/'+path+'/index.html','utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'')
const sitemap=fs.readFileSync('out/sitemap.xml','utf8')
const pages=['beginner','ask',...learning.pages.map(p=>'beginner/'+p.slug)]
const titles=new Set()
for(const path of pages){
  const html=read(path)
  const title=html.match(/<title>(.*?)<\/title>/)?.[1]
  assert.ok(title&&!titles.has(title)&&html.includes('name="description"'),path)
  titles.add(title)
  if(sitemap.includes('<loc>'))assert.ok(sitemap.includes('/'+path+'/</loc>'),path)
}
for(const category of catalog.categories){
  const html=read('category/'+category.slug)
  assert.ok(html.includes('id="appearance"')&&html.includes('id="budget-tier"'))
  assert.ok(read('beginner').includes('id="mistake-'+category.id+'"'))
  assert.equal(html.includes('Plan for your games'),category.showsFps)
  assert.ok(!html.includes('Estimated FPS by resolution'))
  const starters=['study-build','first-build']
  const members=catalog.builds.filter(b=>b.categoryIds.includes(category.id)&&!starters.includes(b.id))
  assert.equal((html.match(/Good enough for you\?/g)||[]).length,members.length)
  for(const b of members)assert.ok(html.includes('href="/builds/'+b.id+'/"'),category.slug+' missing '+b.id)
  for(const id of starters)assert.ok(!html.includes('href="/builds/'+id+'/'),category.slug+' contains '+id)
}
for(const b of catalog.builds){
  const html=read('builds/'+b.id)
  const entry=catalog.buildAdvice.builds[b.id]
  assert.ok(entry.appearance.length&&entry.changelog.length)
  for(const text of ['Small details checklist','Changelog','Last updated','Your next step','id="parts"','aria-label="Shopping disclosure"'])assert.ok(html.includes(text),b.id+' '+text)
  assert.equal((html.match(/Where to spend and where to save/g)||[]).length,b.categoryIds.length)
  for(const id of b.categoryIds){
    const info=entry.categories[id]
    assert.ok(info.spend&&info.save)
    if(info.status==='verified')assert.ok(info.why)
    else assert.equal(info.why,undefined)
    if(id==='gaming')assert.ok(html.includes('Resolution is a target')&&!html.includes('Measured game results'))
    else assert.ok(catalog.apps.some(a=>a.id===info.appId&&a.categoryId===id))
  }
}
for(const file of fs.readdirSync('content').filter(f=>f.endsWith('.md')).map(f=>'guides/'+f.slice(0,-3)).concat(pages.slice(2))){
  const html=read(file)
  assert.ok(html.includes('Your next step'),file)
  if(html.includes('href="/builds/"')){
    assert.ok(html.includes('href="/builds/"'),file)
    continue
  }
  const path=html.match(/href="\/(builds\/[^/]+)\/#parts"/)?.[1]
  assert.ok(path&&read(path).includes('id="parts"'),file)
}
console.log('Passed learning routes, metadata, build advice, category filters, disclosures and guide destinations.')
