import { isStarter } from '../lib/buildPlanner.mjs'
import { getProducts } from '../lib/productCatalog.mjs'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'
import Header from '../components/Header'
import { Brand } from '../components/Icons'
import { getGuides } from '../lib/guides'
import { getPublicCatalog } from '../lib/catalog'
import { siteTitle, webAnalyticsToken } from '../lib/site'
import AffiliateDisclosure from '../components/AffiliateDisclosure'

export const metadata = { title: siteTitle, applicationName: siteTitle }
export const viewport = { themeColor: '#f3f6f5', colorScheme: 'light' }

export default function Layout({ children }) {
 const catalog=getPublicCatalog()
 const search=[
  ...catalog.categories.map(c=>['Category',c.name,'/category/'+c.slug+'/',c.description]),
  ...catalog.builds.map(b=>[isStarter(b)?'Starter build':b.benchmarkBuildId?'Test system':'Build',b.name,'/builds/'+b.id+'/',b.targetUser]),
  ...getGuides().map(g=>['Guide',g.title,'/guides/'+g.slug+'/',g.description]),
  ['Products','Browse all products','/products/','parts catalog'],
  ...getProducts(catalog,{includeExpanded:true}).map(p=>[p.type==='Laptop'?'Laptop':'Product',p.name,'/products/'+p.id+'/',p.type+' '+Object.values(p.specs).join(' ')]),
  ['Benchmarks','Blender CPU and GPU scores','/benchmarks/gpus/','Cycles rendering performance']
 ]
 return <html lang="en-US"><body><a href="#main" className="skip">Skip to content</a><Header search={search}/><main id="main">{children}</main><footer><div className="frame footer-inner"><div><Brand/><p>PC builds, hardware guides and laptop specifications.</p><AffiliateDisclosure/><p className="footer-disclosure">As an Amazon Associate I earn from qualifying purchases.</p></div><nav aria-label="Footer"><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/photo-credits/">Photo credits</a><a href="/privacy/">Privacy policy</a><a href="/disclosure/">Affiliate disclosure</a></nav></div></footer>{webAnalyticsToken&&<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({token:webAnalyticsToken})}/>}</body></html>
}
