import { getProducts } from '../../lib/productCatalog.mjs'
import { metadata as pageMeta } from '../../lib/site'
import ProductBrowser from '../../components/ProductBrowser'

export const metadata = pageMeta('Product search · PC hardware and laptops', 'Search for PC hardware and laptops by model or specification.', '/products/')

export default function Products() {
  const products = getProducts(undefined,{includeExpanded:true}).map(({id,name,isSample,type,image,imageKind,kind,specs,use,referenceOnly}) =>
    ({id,name,isSample,type,image,imageKind,kind,specs,use,referenceOnly}))
  return <section className="store frame product-search">
    <h1>Product search<span className="dot">.</span></h1>
    <ProductBrowser products={products}/>
  </section>
}
