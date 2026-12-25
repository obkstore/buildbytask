import { categoryMembers } from '../../../lib/buildPlanner.mjs'
import { notFound } from 'next/navigation'
import { getPublicCatalog, buildSummary } from '../../../lib/catalog'
import { metadata as pageMeta } from '../../../lib/site'
import CategoryBuilds from '../../../components/CategoryBuilds'
export const dynamicParams = false
export function generateStaticParams() { return getPublicCatalog().categories.map(category => ({slug:category.slug})) }
export async function generateMetadata({params}) {
  const {slug}=await params
  const category=getPublicCatalog().categories.find(item=>item.slug===slug)
  if (!category) notFound()
  return pageMeta(category.name+' PC builds',category.description,'/category/'+slug+'/')
}
export default async function CategoryPage({params}) {
  const {slug}=await params
  const catalog=getPublicCatalog()
  const category=catalog.categories.find(item=>item.slug===slug)
  if (!category) notFound()
  const guide = {'gaming':'rx6600-pubg','it-programming':'docker-lab',engineering:'matlab-coursework',creative:'premiere-storage','everyday-student':'student-storage'}[category.id]
  const members={...catalog,builds:categoryMembers(catalog.builds,category.id)}
  const summaries=Object.fromEntries(members.builds.map(build=>[build.id,buildSummary(build)]))
  return <section className="catalog-page frame"><nav className="category-breadcrumb" aria-label="Breadcrumb"><a href="/builds/">PC Builds</a><span aria-hidden="true"> / </span><span aria-current="page">{category.name}</span></nav><h1>{category.name}</h1><p className="dek">{category.description}</p>
    <div className="category-layout"><aside className="category-advice"><h2>What to prioritize</h2><ul>{category.priorities.map(item=><li key={item}>{item}</li>)}</ul>{guide&&<a className="library-link" href={'/guides/'+guide+'/'}>Read the planning guide →</a>}</aside><details className="category-advice-mobile"><summary>What to prioritize</summary><ul>{category.priorities.map(item=><li key={item}>{item}</li>)}</ul>{guide&&<a href={'/guides/'+guide+'/'}>Read the planning guide →</a>}</details>
    <CategoryBuilds category={category} catalog={members} summaries={summaries}/></div>
    <p><a href={'/beginner/#mistake-'+category.id}>Common mistakes in {category.name} →</a></p>
  </section>
}
