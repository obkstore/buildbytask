import { tag } from '../lib/site'
import { amazonUrl, paidLink } from '../lib/products.mjs'
export default function AmazonButton({ href, label }) {
 if (!href) return null
 const url = amazonUrl(href, tag)
 const action = new URL(url).pathname==='/s' ? 'Search Amazon' : 'Check price on Amazon'
 return <p className="buy-line"><a className="buy" href={url} target="_blank" rel="sponsored noopener" aria-label={action+' for '+label+' (opens in a new tab)'}>{action}</a><span>{paidLink(url)?'Paid link · ':''}{label}</span></p>
}

