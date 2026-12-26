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

  return <section className="ai-advisor" aria-labelledby="ai-advisor-title">
    <span className="feature-label">Cloudflare AI advisor</span>
    <h2 id="ai-advisor-title">Ask about a build choice</h2>
    <p>Ask for a plain-language comparison or a compatibility detail. Answers use the published catalog and identify facts that still need manufacturer confirmation.</p>
    <form onSubmit={ask}>
      <label htmlFor="ai-advisor-question">Your question</label>
      <textarea id="ai-advisor-question" value={question} onChange={event=>setQuestion(event.target.value)} maxLength={800} rows={3} placeholder="Will this CPU and GPU suit a 1440p gaming build?" />
      <button className="primary" type="submit" disabled={loading}>{loading ? 'Thinking…' : 'Ask the advisor'}</button>
    </form>
    {error&&<p className="ai-advisor-error" role="alert">{error}</p>}
    {answer&&<div className="ai-advisor-answer" role="status"><strong>Advisor answer</strong><p>{answer}</p></div>}
    <small>AI can make mistakes. Confirm exact model numbers, support lists and power requirements before buying.</small>
  </section>
}
