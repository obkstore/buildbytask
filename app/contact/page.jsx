import { contactEmail, metadata as meta } from '../../lib/site'

export const metadata = meta('Contact us', 'Ask a PC question, report a hardware specification error or send a privacy request to Build by Task.', '/contact/')

export default function Contact() {
  return <section className="text-page frame"><div>
    <h1>Contact us.</h1>
    <p className="intro">Send questions, corrections and privacy requests to <a href={'mailto:'+contactEmail}>{contactEmail}</a>.</p>
    <h2>Report a mistake</h2>
    <p>Include the page link, exact model number and the detail that seems wrong. A link to the manufacturer’s specifications helps us check the correction.</p>
    <h2>Ask about a build</h2>
    <p>Tell us your budget, country, the programs or games you use and the parts you already own. You can also <a href="/ask/">draft a question</a> before opening your email app.</p>
    <h2>Your privacy</h2>
    <p>Leave out passwords, serial numbers, payment information and order details. Read <a href="/privacy/">how we handle email and browsing data</a>.</p>
  </div></section>
}
