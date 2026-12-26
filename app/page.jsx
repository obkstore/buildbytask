import { isStarter } from '../lib/buildPlanner.mjs'
import LearningLinks from '../components/LearningLinks'
import { getGuides } from '../lib/guides'
import { metadata as pageMeta } from '../lib/site'
import { Icon } from '../components/Icons'
import GuideGrid from '../components/GuideGrid'
import { getPublicCatalog } from '../lib/catalog'
export const metadata = pageMeta('PC builds, hardware guides and laptops','Build a PC on a student budget, compare computer hardware or find a laptop for work, school and play.','/')
export default function Home(){
 const guides = getGuides()
 const catalog = getPublicCatalog()
 const starters = catalog.builds.filter(isStarter)
 return <>
  <div className="frame">
    <section className="welcome">
      <figure>
        <img src="/images/generated/hero-bench.webp" alt="Custom PC parts arranged on a workbench" fetchPriority="high"/>
        <figcaption>Illustrative render</figcaption>
      </figure>
      <div>
        <h1>Build a PC for<br/>what you do.</h1>
        <p>Choose a build for your workload, look up PC hardware or find a laptop for school, work, travel or play.</p>
        <form role="search" action="/products/" className="welcome-search">
          <input name="q" type="search" placeholder="Search parts or laptops" aria-label="Search products by model or specification"/>
          <button type="submit" aria-label="Search products"><Icon name="search" size={22}/></button>
        </form>
        <div className="bench-links"><a href="#categories">Find a build</a><a href="/hardware/">Browse PC hardware</a><a href="/laptops/">Browse laptops</a><a href="/builds/#customize">Build your own</a></div>
      </div>
    </section>
    <section className="catalog-entry-grid" aria-label="Browse product catalogs">
      <a href="/hardware/" className="catalog-entry-card"><Icon name="chip" size={30}/><span><strong>PC Builds &amp; Hardware</strong><small>Compare components and assemble a custom desktop.</small></span><b aria-hidden="true">→</b></a>
      <a href="/laptops/" className="catalog-entry-card"><Icon name="grid" size={30}/><span><strong>Laptops</strong><small>Find business, student, creative and gaming laptops.</small></span><b aria-hidden="true">→</b></a>
    </section>
    <section className="home-ai-promo" aria-labelledby="home-ai-title">
      <span className="home-ai-orb" aria-hidden="true">✦</span>
      <div><span className="home-ai-kicker">Cloudflare Workers AI</span><h2 id="home-ai-title">Get a clearer answer before you build</h2><p>Ask about parts, compatibility or an upgrade. Our AI advisor uses the published catalog and tells you when a detail still needs checking.</p></div>
      <a className="home-ai-link" href="/builds/#ai-advisor">Ask the AI advisor <span aria-hidden="true">→</span></a>
    </section>
    <section className="task-picker" id="categories">
      <div className="section-heading"><h2>Choose your task</h2><a className="library-link" href="/builds/"><Icon name="grid"/> Match multiple tasks</a></div>
      <div className="task-rail">{catalog.categories.map(c=><a key={c.id} href={'/category/'+c.slug+'/'}>
        <Icon name={c.id} size={29}/><h3>{c.name}</h3><p>{c.description}</p>
      </a>)}</div>
    </section>
    <section id="starter-builds" aria-labelledby="starter-title">
      <div><a className="feature-label" href="/beginner/">Beginner Hub</a>
        <h2 id="starter-title">Starter builds</h2>
        <p>Choose a starting budget for your first PC. Each plan lists the parts you need and what to check before ordering.</p>
      </div>
      {starters.map(build=><a className="starter-option" key={build.id} href={'/builds/'+build.id+'/'}>
        <strong>{build.name}</strong><p>{build.targetUser}</p>
        <small><Icon name="clock" size={14}/>{guides.find(g=>g.slug===build.id)?.readTime}</small>
      </a>)}
    </section>
  </div>
  <nav className="frame home-actions" aria-label="PC tools">
  {[
   ['chip','Upgrade my PC','Review the parts you can keep','/builds/#upgrade'],
   ['grid','Compare render speeds','Explore Blender CPU and GPU scores','/benchmarks/gpus/'],
   ['book','Learn the basics','Start with the Beginner Hub','/beginner/']
 ].map(([icon,title,line,url])=><a key={url} href={url}><Icon name={icon} size={26}/><span><strong>{title}</strong><small>{line}</small></span></a>)}
 </nav><GuideGrid guides={guides} home/><LearningLinks/></>
}
