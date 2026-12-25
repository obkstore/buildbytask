import { notFound } from 'next/navigation'
import { metadata as meta } from '../../../lib/site'
import learning from '../../../src/generated/learning.json'
import NextStep from '../../../components/NextStep'
import { safeLink, validDate } from '../../../lib/performance'
export const dynamicParams=false
export function generateStaticParams(){return learning.pages.map(({slug})=>({slug}))}
async function lesson(params){
  const {slug}=await params
  return learning.pages.find(p=>p.slug===slug) || notFound()
}
export async function generateMetadata({params}){
  const p=await lesson(params)
  return meta(p.title,p.answer,'/beginner/'+p.slug+'/','/images/hero.svg','article')
}
export default async function Lesson({params}){
  const p=await lesson(params)
  return <article className="catalog-page frame learning">
    <div className="status-line"><a href="/beginner/">← Beginner Hub</a></div>
    <h1>{p.title}</h1><p className="dek">{p.answer}</p><p>{p.detail}</p>
    {p.checks&&<ul className="small-checks">{p.checks.map(check=><li key={check}><label><input type="checkbox"/>{check}</label></li>)}</ul>}
    {p.status==='verified'&&safeLink(p.sourceUrl)&&validDate(p.lastVerified)&&<a href={p.sourceUrl}>Source · verified {p.lastVerified}</a>}
    <p><a href={'/builds/'+p.buildId+'/'}>What to do next · Open the example build →</a></p>
    <NextStep buildId={p.buildId}/>
  </article>
}
