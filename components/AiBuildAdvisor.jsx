'use client'

import {useState} from 'react'

export default function AiBuildAdvisor() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function ask(event) {
    event.preventDefault()
    const value = question.trim()
    if (!value) return setError('Enter a question about your build.')
    setLoading(true)
    setAnswer('')
    setError('')
    try {
      const response = await fetch('/api/build-advisor', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({question: value})})
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'The advisor could not answer.')
      setAnswer(data.answer)
    } catch (cause) { setError(cause.message || 'The advisor could not answer.') }
    finally { setLoading(false) }
  }

  return <section id="ai-advisor" className="ai-advisor" aria-labelledby="ai-advisor-title">
    <div className="ai-advisor-head">
      <div className="ai-advisor-brand"><span className="ai-advisor-orb" aria-hidden="true">✦</span><span><strong>Cloudflare Workers AI</strong><small>Build by Task advisor</small></span></div>
      <span className="ai-advisor-badge">Catalog grounded</span>
    </div>
    <div className="ai-advisor-copy">
      <div><h2 id="ai-advisor-title">Ask the AI advisor before you buy</h2><p>Get a clear second opinion on a part choice, upgrade or compatibility question. The advisor uses the published catalog and calls out facts that still need manufacturer confirmation.</p></div>
      <ul className="ai-advisor-points" aria-label="Advisor features"><li>Plain-language explanations</li><li>Published catalog context</li><li>Unknowns called out clearly</li></ul>
    </div>
    <form onSubmit={ask}>
      <label htmlFor="ai-advisor-question">Your question</label>
      <div className="ai-advisor-input"><textarea id="ai-advisor-question" value={question} onChange={event=>setQuestion(event.target.value)} maxLength={800} rows={3} placeholder="Will this CPU and GPU suit a 1440p gaming build?" /><div><span>Use exact model names for a more useful answer.</span><span>{question.length}/800</span></div></div>
      <button className="ai-advisor-submit" type="submit" disabled={loading}><span>{loading ? 'Thinking…' : 'Ask the advisor'}</span><span aria-hidden="true">→</span></button>
    </form>
    {error&&<p className="ai-advisor-error" role="alert">{error}</p>}
    {answer&&<div className="ai-advisor-answer" role="status"><div><strong>Advisor answer</strong><span>AI-generated from the published catalog</span></div><p>{answer}</p></div>}
    <small className="ai-advisor-disclaimer">AI can make mistakes. Confirm exact model numbers, support lists and power requirements before buying.</small>
  </section>
}
