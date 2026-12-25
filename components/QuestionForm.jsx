'use client'
import categories from '../src/generated/categories.json'
export default function QuestionForm({email}){
  return <form className="ask-form" onSubmit={event=>{
    event.preventDefault()
    const fields=event.currentTarget.elements
    const body=fields.question.value.trim()
    if (!body) return fields.question.focus()
    const subject='Build by Task · '+fields.topic.value
    window.location.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
  }}>
    <p id="email-note">Review and send your message in your email app. If it doesn’t open, email <a href={'mailto:'+email}>{email}</a> directly.</p>
    <label>Category<select id="topic">{categories.map(c=><option key={c.id}>{c.name}</option>)}</select></label>
    <label>Your question<textarea id="question" required maxLength={800} rows={4} aria-describedby="email-note"/></label>
    <button className="primary" type="submit">Open email draft</button>
  </form>
}
