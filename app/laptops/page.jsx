import { getProducts } from '../../lib/productCatalog.mjs'
import { metadata as pageMeta } from '../../lib/site'
import ProductBrowser from '../../components/ProductBrowser'

export const metadata = pageMeta('Laptops', 'Browse business, student, premium, creative and gaming laptops with model-specific specifications.', '/laptops/')

export default function LaptopsPage() {
  const products = getProducts(undefined,{includeExpanded:true})
    .filter(product => product.type === 'Laptop')
    .map(({id,name,isSample,type,image,imageKind,kind,specs,use}) => ({id,name,isSample,type,image,imageKind,kind,specs,use}))
  return <section className="catalog-page frame catalog-landing">
    <div className="catalog-landing-heading"><span className="feature-label">Portable computers</span><h1>Laptops<span className="dot">.</span></h1><p>Find a laptop for work, school, travel, creative projects or gaming. Each result keeps laptop specifications separate from desktop PC hardware.</p></div>
    <ProductBrowser products={products} fixedType="Laptop"/>
  </section>
}
