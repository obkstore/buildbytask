import { metadata as pageMeta } from '../../lib/site'
import AffiliateDisclosure from '../../components/AffiliateDisclosure'
export const metadata=pageMeta('Affiliate disclosure','How shopping links work on Build by Task.','/disclosure/')
export default function DisclosurePage() {
  return <section className="text-page frame"><div><h1>Affiliate disclosure.</h1><AffiliateDisclosure/>
    <h2>Shopping links</h2><p>“Search Amazon” opens a list of results. “Check price on Amazon” opens a retailer link. Confirm the exact model, configuration and seller before you order. When we use affiliate links, a qualifying purchase may earn us a commission at no extra cost to you.</p>
    <h2>Budget estimates</h2><p>Build budgets are planning targets. Check the complete cart, compatibility, seller terms, shipping and tax before buying.</p>
    <p>See <a href="/about/">how we choose parts</a> for our editorial approach.</p>
  </div></section>
}
