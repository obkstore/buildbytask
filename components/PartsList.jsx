import {PartIcon} from './Icons'
import AmazonButton from './AmazonButton'
export default function PartsList({ parts, options = [], products = [], partReasons = {} }) {
  return <section className="catalog-section" id="parts"><h2>Parts list</h2><div className="parts-grid">
    {parts.map(part => {
      const image=options.find(p=>p.id===(part.productId||part.id))?.image || products.find(p=>p.id===part.productId)?.image || part.image
      const product=products.find(p=>p.id===(part.productId||part.id))
      const shoppingUrl=product && !product.referenceOnly && (part.affiliateUrl || product.searchUrl)
      return <article className="part-card" key={part.id}>
      {image.startsWith('/images/placeholders/')?<PartIcon type={part.type}/>:<img src={image} alt={part.imageKind==='generated-category'?part.type+' illustrative render':part.productName || part.name} width="96" height="72" loading="lazy"/>}
      {part.imageKind==='generated-category'&&<small className="image-note">Illustrative render</small>}
      <div><div className="status-line"><span>{part.type}</span>{part.isSample && <span className="sample-badge">{product?'Illustrative selection':'Choose a model'}</span>}</div>
      <h3>{part.name}</h3><p>{part.shortSpec}</p>{partReasons[part.productId||part.id]&&<p className="part-reason"><strong>Why this part:</strong> {partReasons[part.productId||part.id]}</p>}{product&&<a className="part-spec" href={'/products/'+(part.productId||part.id)+'/'}>View product details →</a>}{!product&&part.isSample&&<a className="part-spec" href={'/hardware/?type='+part.type}>Browse {part.type} options →</a>}<AmazonButton href={shoppingUrl} label={part.productName || part.name}/></div>
    </article>})}
  </div></section>
}
