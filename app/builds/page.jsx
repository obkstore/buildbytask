import { getBuilderParts } from '../../lib/productCatalog.mjs'
import { getPublicCatalog } from '../../lib/catalog'
import { metadata as pageMeta } from '../../lib/site'
import { PlanFinder } from '../../components/CategoryBuilds'
import BuildSearch from '../../components/BuildSearch'
import {PartIcon} from '../../components/Icons'
import UpgradePath from '../../components/UpgradePath'
import AiBuildAdvisor from '../../components/AiBuildAdvisor'

export const metadata=pageMeta('PC builds by task','Find a starting configuration, compare parts or plan an upgrade with the component catalog.','/builds/')
export default function Builds(){
  const catalog=getPublicCatalog()
  const parts=getBuilderParts(catalog)
  return <section className="catalog-page frame">
    <nav className="build-jumps" aria-label="Build tools"><a href="#customize">Customize your build</a><a href="#upgrade">Upgrade your PC</a><a href="/products/">Browse products</a></nav>
    <h1>What will you use your PC for?</h1>
    <section className="custom-build-feature" aria-labelledby="custom-build-feature-title"><span className="feature-label">Custom builds pilot</span><h2 id="custom-build-feature-title">Start with a gaming build that explains every part</h2><p>Four gaming tiers now show the parts, compatibility result, manufacturer evidence and upgrade path together. Use them as a checked starting point, then customize the configuration.</p><div className="custom-build-actions"><a className="primary" href="/category/gaming/">Explore the four Gaming builds →</a><a className="custom-build-ai-link" href="#ai-advisor">Ask the AI advisor</a></div></section>
    <PlanFinder catalog={catalog}/>
    <div className="category-grid">{catalog.categories.map(c=><a className="category-card" href={'/category/'+c.slug+'/'} key={c.id}><h2>{c.name}</h2><p>{c.description}</p><span>Explore builds →</span></a>)}</div>
    <AiBuildAdvisor/>
    <section id="upgrade" className="catalog-section"><h2>Upgrade your current PC</h2>
      <p>Start with the task that slows you down. Record your current parts, check fit and compare one change at a time.</p>
      <nav className="jump-links"><a href="#customize">Enter my parts</a><a href="/guides/memory-capacity/">Check RAM</a><a href="/benchmarks/gpus/">Compare Blender scores</a><a href="/guides/student-storage/">Plan storage</a></nav>
      {catalog.builds.filter(b=>catalog.upgrades.some(u=>u.fromBuildId===b.id)).map(build=><UpgradePath build={build} catalog={catalog} key={build.id}/>)}
    </section>
    <BuildSearch parts={parts} allowProductStart/>
    <details className="parts-directory"><summary id="products">Component catalog and related builds</summary><a className="primary" href="/products/">Browse products and specifications</a>
    <div className="parts-grid">{parts.map(p=><article key={p.id} id={'part-'+p.id} className="part-card">{p.image.startsWith('/images/placeholders/')?<PartIcon type={p.type}/>:<img src={p.image} alt="" loading="lazy"/>}<div>
      <small>{p.type}</small> {p.isSample&&<small className="sample-badge">Illustrative selection</small>}<h3>{p.name}</h3><p>{p.shortSpec}</p>{!p.benchmarkBuildId&&<a href={'/products/'+p.id+'/'}>View specifications →</a>}
      {catalog.builds.filter(b=>b.parts.some(id=>id===p.id||catalog.parts.find(part=>part.id===id)?.productId===p.id)).map(b=><p key={b.id}><a href={'/builds/'+b.id+'/#parts'}>{b.name} →</a></p>)}
    </div></article>)}</div></details>
  </section>
}
