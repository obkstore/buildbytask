'use client'
import { useState } from 'react'
import { topics } from './topics'
import { Icon } from './Icons'
export default function GuideGrid({ guides, title = 'Latest guides', initial = 'All guides', home = false }) {
 const [active, setActive] = useState(initial)
 const [expanded, setExpanded] = useState(!home)
 const [query,setQuery]=useState('')
 const filtered=guides.filter(g=>(active==='All guides'||g.category===active)&&[g.title,g.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const visible = expanded ? filtered : filtered.slice(0, 3)
 const Heading = home ? 'h2' : 'h1'
 return <section className="library frame" id="guides"><div className="section-heading"><Heading>{title}<span className="dot">.</span></Heading>{home && <a className="library-link" href="/guides/"><Icon name="grid" size={15}/> Guide library</a>}</div>
 {!home&&<label className="guide-search">Search the library<input type="search" value={query} placeholder="Game, component or application" onChange={e=>setQuery(e.target.value)}/></label>}
 <div className="filter-line" aria-label="Filter guides">{topics.map(t=><button type="button" key={t.name} aria-pressed={t.name===active} onClick={()=>{setActive(t.name);setExpanded(!home)}}>{t.label||t.name}</button>)}</div>
 {!visible.length&&<p role="status">No matching guides in this topic.</p>}<div className="cards">{visible.map(g=><article className="guide-card" key={g.slug}><a href={'/guides/'+g.slug+'/'}><div className="card-image">{g.series&&<strong className="guide-series">{g.series}</strong>}<img src={g.image} alt="" loading="lazy"/></div><div className="card-copy"><div className="card-meta"><span>{g.category === 'Builds'?'PC builds':g.category}</span><i/> {g.readTime}</div><h3>{g.title}</h3><p>{g.description}</p></div></a></article>)}</div>
 {!expanded && filtered.length>visible.length && <button className="more" onClick={()=>setExpanded(true)}>Show all {filtered.length} guides</button>}{!home&&<nav className="plan-links" aria-label="Guide topics">{topics.filter(t=>t.slug).map(t=><a href={'/guides/topic/'+t.slug+'/'} key={t.slug}>{t.name} →</a>)}</nav>}</section>
}
