import { getGuides } from '../../../../lib/guides'
import { metadata as pageMeta } from '../../../../lib/site'
import { topics } from '../../../../components/topics'
import GuideGrid from '../../../../components/GuideGrid'
export function generateStaticParams(){return topics.filter(t=>t.slug).map(t=>({topic:t.slug}))}
export const dynamicParams = false
export async function generateMetadata({params}){const {topic}=await params;const t=topics.find(x=>x.slug===topic);return pageMeta((t.label||t.name)+' guides','Browse '+t.name.toLowerCase()+' guides for first-time PC builders.','/guides/topic/'+topic+'/')}
export default async function Topic({params}){const {topic}=await params;const t=topics.find(x=>x.slug===topic);return <GuideGrid guides={getGuides()} title="Guide library" initial={t.name}/>}
