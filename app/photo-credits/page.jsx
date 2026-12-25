import { getProducts } from '../../lib/productCatalog.mjs'
import { metadata as pageMeta } from '../../lib/site'

export const metadata=pageMeta('Product photo credits','Creators, original files and reuse licenses for product photography on Build by Task.','/photo-credits/')

export default function Credits(){
  return <section className="catalog-page frame credits">
    <h1>Product photo credits</h1>
    <p>These photographs and video stills come from Wikimedia Commons. Each image retains the license listed below. We use resized previews, including still frames from videos. The creators do not endorse this site.</p>
    {getProducts(undefined,{includeExpanded:true}).filter(p=>p.photo).map(({id,name,photo:p})=>
      <article id={id} key={id}>
        <img src={p.image} width="170" height="110" alt={p.label} loading="lazy"/>
        <div>
          <h2><a href={'/products/'+id+'/'}>{name}</a></h2>
          <p>{p.label}</p>
          <strong>{p.video?'Video still':'Photo'} by {p.author}</strong> under the <a href={p.terms}>{p.license}</a> license
          <p><a href={p.source}>{p.title}</a>{p.video&&<> / <a href={p.video}>Original video</a></>}</p>
        </div>
      </article>)}
  </section>
}
