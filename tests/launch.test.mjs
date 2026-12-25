import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync, readdirSync, readFileSync} from 'node:fs'
import {contactEmail, origin, siteOrigin} from '../lib/site.js'
import {getProducts, getBuilderParts} from '../lib/productCatalog.mjs'
import {getCatalog} from '../lib/catalog.js'
import {loadGpuPerGameFps} from '../lib/gpuData.mjs'
import {explore} from '../lib/benchmarkHelpers.mjs'

const read=file=>readFileSync('out/'+file,'utf8')
const page=route=>read(route.slice(1)+'index.html').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')

test('public URLs use a single HTTPS origin',()=>{
  assert.equal(siteOrigin('https://www.example.com/'),'https://www.example.com')
  for(const bad of ['http://example.com','https://example.com/foo','https://example.com/?foo','https://u:p@example.com']) {
    assert.throws(()=>siteOrigin(bad))
  }
  const robots=read('robots.txt')
  assert.ok(robots.includes('Allow: /')&&!robots.includes('Disallow: /'))
  assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml'))
  const locations=Array.from(read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1])
  const routes=readdirSync('out',{recursive:true}).map(file=>file.replaceAll('\\','/'))
    .filter(file=>file.endsWith('index.html')&&!/^(404|_not-found)\//.test(file))
    .map(file=>'/'+file.slice(0,-10))
  assert.deepEqual(locations.sort(),routes.map(route=>origin+route).sort())
  const titles=new Set(), descriptions=new Set()
  for(const route of routes){
    const html=page(route)
    assert.equal(html.match(/<h1\b/g)?.length,1,route)
    assert.ok(html.includes('rel="canonical" href="'+origin+route+'"'),route)
    assert.ok(html.includes('property="og:url" content="'+origin+route+'"'),route)
    const image=html.match(/property="og:image" content="([^"]+)"/)?.[1]
    assert.ok(image?.startsWith(origin+'/')&&existsSync('out'+new URL(image).pathname),route)
    const title=html.match(/<title>(.+?)<\/title>/)?.[1]
    const description=html.match(/name="description" content="([^"]+)"/)?.[1]
    assert.ok(title&&!titles.has(title),route+' duplicate or missing title')
    assert.ok(description&&!descriptions.has(description),route+' duplicate or missing description')
    titles.add(title)
    descriptions.add(description)
    assert.ok(html.includes('href="/contact/"'),route)
    assert.ok(!/Demo (content|disclosure)|Link coming soon|Preview only|Sample (data|content|GPU [AB])|Editorial review pending|replacing this sample|planning placeholder/i.test(html),route+' shows unfinished content')
    assert.ok(!html.includes('teamgroupinc.com/en/products/ssd')&&!html.includes('352091d2-bb9e')&&!html.includes('href="https://rog.asus.com/motherboards/"'),route)
  }
})

test('contact, questions and privacy describe the actual channels',()=>{
  for(const route of ['/contact/','/ask/'])assert.ok(page(route).includes('mailto:'+contactEmail))
  assert.match(page('/ask/'),/Open email draft/)
  assert.match(page('/privacy/'),/search terms in the results URL/)
  assert.match(page('/privacy/'),/hosting logs/)
  assert.match(page('/benchmarks/gpus/'),/href="\/compare\/gpus\/"/)
})

test('desktop builder excludes examples, laptop graphics and integrated parts without losing benchmark access',()=>{
  const catalog=getCatalog()
  const all=getProducts(catalog,{includeExamples:true})
  const ids=new Set(getBuilderParts(catalog).map(p=>p.id))
  const data=loadGpuPerGameFps()
  for(const p of all){
    if(p.kind==='Example'){
      assert.ok(!existsSync('out/products/'+p.id+'/index.html'),p.id)
      assert.ok(!ids.has(p.id))
    }
    if(p.type==='Laptop'||/Laptop GPU|Radeon Vega 11|Core i9-13900H$/.test(p.name))assert.ok(!ids.has(p.id),p.id)
    if(p.referenceOnly){
      const url=page('/products/'+p.id+'/').match(/href="\/benchmarks\/gpus\/\?([^"]+)"/)?.[1]
      assert.ok(url&&explore(data,new URLSearchParams(url)).rows.length>0,p.name)
    }
  }
  assert.ok(ids.has('cpu-am4'))
  assert.ok(ids.has('amd-ryzen-9-7950x3d'))
})
