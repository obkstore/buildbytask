import { getBuilderParts, getProducts } from '../../../lib/productCatalog.mjs'
import { isStarter } from '../../../lib/buildPlanner.mjs'
import { notFound } from 'next/navigation'
import { getPublicCatalog } from '../../../lib/catalog'
import { renderSections } from '../../../lib/guides'
import { metadata as pageMeta } from '../../../lib/site'
import AffiliateDisclosure from '../../../components/AffiliateDisclosure'
import AmazonButton from '../../../components/AmazonButton'
import { BuildRecord, BuildChecks } from '../../../components/BuildAdvice'
import NextStep from '../../../components/NextStep'
import PartsList from '../../../components/PartsList'
import UpgradePath from '../../../components/UpgradePath'
import CategoryBuilds from '../../../components/CategoryBuilds'
import BuildSearch from '../../../components/BuildSearch'
import ReferenceNotes from '../../../components/ReferenceNotes'
import BuildCompatibility from '../../../components/BuildCompatibility'
export const dynamicParams=false
export function generateStaticParams(){return getPublicCatalog().builds.map(build=>({id:build.id}))}
export async function generateMetadata({params}) {
  const {id}=await params
  const build=getPublicCatalog().builds.find(item=>item.id===id)
  if(!build) notFound()
  const description=isStarter(build)
    ? 'Customize this starter desktop, review its parts and check upgrade options. '+build.targetUser
    : `${build.targetUser} ${build.purpose||'Review the parts, compatibility notes and upgrade path.'}${build.customBuild?' Build: '+build.name+'.':''}`
  return pageMeta(isStarter(build)?build.name+' – parts list':build.name,description,'/builds/'+id+'/')
}
export default async function BuildPage({params}) {
  const {id}=await params
  const catalog=getPublicCatalog()
  const build=catalog.builds.find(item=>item.id===id)
  if(!build) notFound()
  const sections=await renderSections(build.explanation)
  const categories=catalog.categories.filter(category=>build.categoryIds.includes(category.id))
  const parts=build.parts.map(key=>catalog.parts.find(p=>p.id===key))
  const options=getBuilderParts(catalog)
  const products=getProducts(catalog,{includeExpanded:true})
  const fullById=new Map(products.map(product=>[product.id,product]))
  const compatibilityParts=build.parts.map(id=>fullById.get(id)).filter(Boolean)
  const initial=parts.map(p=>options.find(option=>option.id===(p.productId||p.id))).filter(Boolean)
  return <article className="catalog-page frame build-detail">
    <nav className="build-categories" aria-label="Build categories">{isStarter(build)?<><a href="/#starter-builds">Starter builds</a><a href="/beginner/">Beginner Hub</a></>:<><a href="/builds/">PC Builds</a>{categories.map(c=><a key={c.id} href={'/category/'+c.slug+'/'}>{c.name}</a>)}</>}</nav>
    <h1>{build.name}</h1><p className="dek">{build.targetUser}</p>
    <div className="status-line"><span>{build.budgetTier}</span>{isStarter(build)&&<span className="sample-badge">Budget target</span>}</div>
    <nav className="jump-links" aria-label="Jump to a section">
      <a href="#parts">Parts list</a><a href="#fit">Workload fit</a><a href="#explanation">Full guide</a>
      <a href="#customize">Customize</a><a href="#checks">Checklist</a>
    </nav>
    <AffiliateDisclosure/>
    <ReferenceNotes build={build}/>
    <PartsList parts={parts} options={options} products={products} partReasons={build.partReasons||{}}/>
    {build.customBuild&&<BuildCompatibility build={build} parts={compatibilityParts}/>} 
    <section id="fit" className="catalog-section"><h2>Workload fit</h2>
      {categories.map(category=><details className="fit-detail" key={category.id} open={categories.length===1}>
        <summary>{category.name}{category.showsFps&&build.benchmarkBuildId?' · Gaming Performance':''}</summary>
        <CategoryBuilds category={category} catalog={catalog} summaries={{}} onlyBuildId={build.id}/>
      </details>)}
    </section>
    <section id="explanation"><h2>Full build guide</h2>
      <div className="prose original-explanation">{sections.map((section,index)=>section.html ? <div key={index} dangerouslySetInnerHTML={{__html:section.html}}/> : <AmazonButton key={index} {...section}/>)}</div>
      <BuildRecord entry={catalog.buildAdvice.builds[id]}/>
    </section>
    <div id="checks"><BuildChecks checks={catalog.buildAdvice.checks}/></div>
    <UpgradePath build={build} catalog={catalog}/>
    <BuildSearch parts={options} initial={initial} omittedTypes={parts.filter(p=>!initial.some(i=>i.id===(p.productId||p.id))).map(p=>p.type)}/>
    <NextStep buildId={id} onBuild/>
  </article>
}
