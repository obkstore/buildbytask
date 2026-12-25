import { contactEmail, metadata as meta } from '../../lib/site'
import learning from '../../src/generated/learning.json'
import QuestionForm from '../../components/QuestionForm'
export const metadata=meta('Ask a PC building question','Draft an email about your PC and find answers about cases, monitors and upgrades.','/ask/')
export default function Ask(){
  return <section className="catalog-page frame learning"><a href="/beginner/">← Beginner Hub</a>
    <h1>Ask a question</h1><QuestionForm email={contactEmail}/>
    <h2>Common questions</h2>{learning.questions.map(([q,a])=><article key={q}><h3>{q}</h3><p>{a}</p></article>)}
  </section>
}
