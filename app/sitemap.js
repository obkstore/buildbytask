import { getProducts } from '../lib/productCatalog.mjs'
import learning from '../src/generated/learning.json'
import { getGuides } from '../lib/guides'
import { topics } from '../components/topics'
import { origin } from '../lib/site'
import { getPublicCatalog } from '../lib/catalog'
export const dynamic='force-static'
export default function sitemap() {
  const {categories,builds}=getPublicCatalog()
  const pages=['/','/products/','/hardware/','/laptops/',...getProducts(undefined,{includeExpanded:true}).map(p=>'/products/'+p.id+'/'),'/photo-credits/','/builds/','/beginner/','/ask/',...learning.pages.map(p=>'/beginner/'+p.slug+'/'),'/guides/','/about/','/contact/','/privacy/','/disclosure/','/compare/gpus/','/benchmarks/gpus/',
    ...topics.filter(topic=>topic.slug).map(topic=>'/guides/topic/'+topic.slug+'/'),
    ...categories.map(category=>'/category/'+category.slug+'/'),
    ...builds.map(build=>'/builds/'+build.id+'/')]
  return [...pages.map(page=>({url:origin+page})),...getGuides().map(guide=>({url:origin+'/guides/'+guide.slug+'/',lastModified:guide.date}))]
}
