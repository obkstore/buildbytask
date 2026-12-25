import { getPublicCatalog } from '../lib/catalog'
import { paidLink } from '../lib/products.mjs'
import { tag } from '../lib/site'
export default function AffiliateDisclosure() {
  const active = Boolean(tag) || getPublicCatalog().parts.some(part => paidLink(part.affiliateUrl))
  return <aside className="notice" aria-label="Shopping disclosure">
    {active ? <>As an Amazon Associate I earn from qualifying purchases.</> : <>Shopping links currently earn us no commission.</>}
    {' '}<a href="/disclosure/">Affiliate disclosure</a>
  </aside>
}

