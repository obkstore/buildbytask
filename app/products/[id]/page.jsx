import { notFound } from 'next/navigation'
import { metadata as pageMeta } from '../../../lib/site'
import { getProducts } from '../../../lib/productCatalog.mjs'
import ProductArt from '../../../components/ProductArt'
import AmazonButton from '../../../components/AmazonButton'
import AffiliateDisclosure from '../../../components/AffiliateDisclosure'

export const dynamicParams=false
export function generateStaticParams(){return getProducts(undefined,{includeExpanded:true}).map(({id})=>({id}))}
async function findProduct(params){
  const {id}=await params
  return getProducts(undefined,{includeExpanded:true}).find(p=>p.id===id) || notFound()
}
export async function generateMetadata({params}){
  const p=await findProduct(params)
  const details=p.type==='Laptop'?[p.specs.Processor,p.specs.Memory,p.specs.Storage].filter(Boolean).join(', '):''
  const description = p.referenceOnly ? p.name+' benchmark reference. Check the test platform and configuration for this '+p.referenceOnly.toLowerCase()+' component.'
    : details ? p.name+' with '+details+'. Compare the configuration and check the exact model before buying.'
    : p.name+' specifications. '+p.use
  return pageMeta(p.name+' specifications',description,'/products/'+p.id+'/',p.image)
}

export default async function ProductPage({params}) {
  const p=await findProduct(params)
  const category=p.type==='Laptop'?'/laptops/':(p.desktopPart?'/hardware/?':'/products/?')+new URLSearchParams({type:p.type})
  return <article className="store frame">
    <nav className="product-path" aria-label="Breadcrumb"><a href="/products/">Products</a> / <a href={category}>{p.type}</a></nav>
    <div className="product-summary">
      <figure className="product-figure">
        <ProductArt part={p}/>
        {p.photo&&<figcaption>{p.photo.label}. <a href={'/photo-credits/#'+p.id}>{p.photo.author} ({p.photo.license})</a></figcaption>}
      </figure>
      <div>
        <div className="status-line">{p.referenceOnly ? p.referenceOnly+' · Benchmark reference' : p.kind}
          {p.isSample&&<span className="sample-badge">Illustrative selection</span>}</div>
        <h1>{p.name}</h1>
        <p>{p.referenceOnly?'This component belongs to a specific system configuration. Use it to interpret benchmark results. It cannot be selected as a standalone desktop part.':p.use}</p>
        {p.sourceLimited&&<p className="notice">The benchmark identifies this component but omits some specifications. Check the exact model with the manufacturer.</p>}
        <div className="part-actions">
          {(p.affiliateUrl||p.searchUrl)&&<><AffiliateDisclosure/><AmazonButton href={p.affiliateUrl || p.searchUrl} label={p.name}/></>}
          {p.desktopPart ? <a className="outline-action" href={'/builds/?part='+p.id+'#customize'}>Start a build with this part</a>
            : p.type==='Laptop' ? <a className="outline-action" href="/laptops/">Compare other laptops</a>
            : <a className="outline-action" href={'/benchmarks/gpus/?'+new URLSearchParams({[p.type==='GPU'?'gpu':'q']:p.name})}>View benchmark results</a>}
        </div>
        {p.searchUrl&&<small>Opens Amazon search results. Confirm the exact model and seller before ordering.</small>}
      </div>
    </div>
    <div className="product-info">
      <section><h2>Specifications</h2>
        {p.kind==='Test configuration'&&<p>As recorded in the linked benchmark systems.</p>}
        {Object.keys(p.specs).length ? <dl>{Object.entries(p.specs).filter(([key])=>!['Data status','Reference source','Catalog role','Benchmark name'].includes(key)).map(([key,value])=>
          <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl> : <p>{p.shortSpec}</p>}
        {p.source&&<a href={p.source} target="_blank" rel="noopener noreferrer">Manufacturer specifications ↗</a>}
      </section>
      <div>{!p.referenceOnly&&p.check&&<aside><h2>Before you buy</h2><p>{p.check}</p></aside>}
        {p.builds.length>0&&<section><h2>Used in these builds</h2>{p.builds.map(b=>
          <a key={b.id} href={'/builds/'+b.id+'/#parts'}>{b.name} →</a>)}</section>}
        <a href={category}>Browse more in {p.type} →</a>
      </div>
    </div>
  </article>
}
