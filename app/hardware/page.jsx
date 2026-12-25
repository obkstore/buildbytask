import { getProducts } from '../../lib/productCatalog.mjs'
import { metadata as pageMeta } from '../../lib/site'
import ProductBrowser from '../../components/ProductBrowser'

export const metadata = pageMeta('PC Builds & Hardware', 'Browse processors, graphics cards, motherboards, storage, power supplies and other components for custom PC builds.', '/hardware/')

export default function HardwarePage() {
  const products = getProducts(undefined,{includeExpanded:true})
    .filter(product => product.desktopPart)
    .map(({id,name,isSample,type,image,imageKind,kind,specs,use}) => ({id,name,isSample,type,image,imageKind,kind,specs,use}))
  return <section className="catalog-page frame catalog-landing">
    <div className="catalog-landing-heading"><span className="feature-label">Desktop systems</span><h1>PC Builds &amp; Hardware<span className="dot">.</span></h1><p>Choose the parts for a custom computer, compare specifications and open a build-ready product profile.</p></div>
    <ProductBrowser products={products}/>
  </section>
}
