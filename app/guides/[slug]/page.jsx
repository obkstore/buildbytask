import NextStep from '../../../components/NextStep'
import learning from '../../../src/generated/learning.json'
import { getGuides, getSections } from '../../../lib/guides'
import { metadata as pageMeta } from '../../../lib/site'
import AmazonButton from '../../../components/AmazonButton'
import Disclosure from '../../../components/Disclosure'
import { Icon } from '../../../components/Icons'
export const dynamicParams = false
export function generateStaticParams(){return getGuides().map(({slug})=>({slug}))}
export async function generateMetadata({params}){const {slug}=await params;const g=getGuides().find(x=>x.slug===slug);return pageMeta(g.title,g.description,'/guides/'+slug+'/',g.image,'article')}
export default async function Article({params}){
 const {slug}=await params;const g=getGuides().find(x=>x.slug===slug);const sections=await getSections(slug)
 return <article className="article frame"><div className="article-head"><div className="crumb"><a href="/guides/">Guide library</a> / {g.category}</div><h1>{g.title}</h1><p className="dek">{g.description}</p><div className="byline"><time dateTime={g.date}>{new Date(g.date+'T12:00:00Z').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'})}</time><span>·</span><Icon name="clock" size={15}/>{g.readTime}</div></div><div className="article-banner"><img src={g.image} alt="Illustrative hardware render"/></div><div className="prose"><Disclosure/>{sections.map((s,i)=>s.html?<div key={i} dangerouslySetInnerHTML={{__html:s.html}}/>:<AmazonButton key={i} {...s}/>)}<a className="library-link back" href="/guides/">Browse all guides</a></div><NextStep buildId={g.build||learning.guideBuilds[slug]} generic={g.genericNextStep}/></article>
}
