import learning from '../src/generated/learning.json'
export default function LearningLinks(){
  const [question,answer]=learning.questions[learning.weekly]
  return <section className="frame learn-strip">
    <div><h2>Beginner Hub</h2><p>Get a quick answer before you choose parts.</p>
      <a href="/beginner/">Browse beginner guides →</a> <a href="/beginner/#mistakes">Common mistakes</a></div>
    <div><h2>Common question</h2>
      <strong>{question}</strong><p>{answer}</p><a href="/ask/">Ask a question →</a></div>
  </section>
}
