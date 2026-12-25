import { metadata as meta } from '../../lib/site'
import learning from '../../src/generated/learning.json'
import categories from '../../src/generated/categories.json'
export const metadata=meta('Beginner Hub','Quick answers about PC parts, secondhand buying and common mistakes for five kinds of builds.','/beginner/')
export default function Hub(){
  return <section className="catalog-page frame learning">
    <h1>Beginner Hub</h1>
    <p className="dek">Pick one question, then try the advice on a build.</p>
    <a className="primary" href="/#starter-builds">Compare starter builds →</a>
    <div className="lesson-grid">{learning.pages.map(page=><a key={page.slug} href={'/beginner/'+page.slug+'/'}><h2>{page.title}</h2><span>Read guide →</span></a>)}</div>
    <section id="mistakes"><h2>Common mistakes</h2>
      {categories.map(c=>{
        const [mistake,why,action]=learning.mistakes[c.id]
        return <article key={c.id} id={'mistake-'+c.id}><a href={'/category/'+c.slug+'/'}>{c.name} builds →</a>
          <h3>{mistake}</h3><p>{why}</p><p><strong>Try this instead. </strong>{action}</p></article>
      })}
    </section><a className="primary" href="/ask/">Ask a question</a>
  </section>
}
