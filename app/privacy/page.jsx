import { metadata as pageMeta } from '../../lib/site'
export const metadata=pageMeta('Privacy policy','How this static website handles browsing, searches, and visits to retailers.','/privacy/')
export default function Privacy(){
  return <section className="text-page frame"><div>
    <h1>Privacy policy.</h1>
    <p className="intro">You can read our guides and compare hardware without an account.</p>
    <h2>Search and browsing</h2>
    <p>Homepage product searches put your search terms in the results URL. Your browser sends that URL to the host. Product and benchmark filters can also change the URL. Reloading, opening or sharing a link can reveal its search terms and filters. URLs may appear in your browser history and hosting logs. Avoid entering private information.</p>
    <p>Guide filtering and custom part selections run in your browser. Opening a build from a product puts the starting part ID in the URL. The site does not set tracking cookies. Cloudflare Web Analytics is disabled in the local build. If its optional production beacon is enabled, it collects page-performance measurements without using cookies or storing browser identifiers.</p>
    <h2>Hosting</h2>
    <p>The host receives request details such as your IP address, requested URL, browser information and request time. It may use them for delivery, security and operational logs.</p>
    <h2>Email</h2>
    <p>The question form opens a draft in your email app. If you send it, we receive your address, message and anything you attach through our email provider. We use this information to respond and investigate corrections. Please leave out sensitive information.</p>
    <h2>Retailers and external links</h2>
    <p>Other websites handle your visit under their own privacy policies. Amazon search links include product names. When affiliate tracking is enabled, links may include a publisher ID and Amazon may use cookies to attribute purchases.</p>
    <p>Read the <a href="https://www.amazon.com/gp/help/customer/display.html?nodeId=468496">Amazon Privacy Notice</a> and our <a href="/disclosure/">affiliate disclosure</a>. For privacy questions or a request about an email you sent, <a href="/contact/">contact us</a>.</p>
  </div></section>
}
