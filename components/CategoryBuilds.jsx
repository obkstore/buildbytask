'use client'
import { useState } from 'react'
import BuildAdvice from './BuildAdvice'
import AppSuitability from './AppSuitability'
import ReferenceNotes from './ReferenceNotes'

import { capacity, categoryMembers, isStarter, planGroups } from '../lib/buildPlanner.mjs'

function partSummary(part) {
  if (!capacity(part)) return part.name
  return [capacity(part)+' GB', (part.name+' '+part.shortSpec).match(/DDR[345]/i)?.[0]].filter(Boolean).join(' · ')
}

const descriptions = { 'Build plans':'Choose a starting point, then check fit and software requirements.' }

export default function CategoryBuilds({ category, catalog, summaries, onlyBuildId }) {
  const [tier,setTier] = useState('')
  const [look,setLook] = useState('')
  const [memory,setMemory] = useState('')
  const appearance = b => catalog.buildAdvice.builds[b.id]?.appearance || []
  const members = catalog.builds.filter(b => b.categoryIds.includes(category.id) && (!onlyBuildId || b.id===onlyBuildId))
  const partsById = new Map(catalog.parts.map(p => [p.id,p]))
  const partsFor = b => b.parts.map(id => partsById.get(id)).filter(Boolean)
  const unique = items => [...new Set(items)].sort()
  const looks = unique(members.flatMap(appearance))
  const builds = members.filter(b => (!tier || b.budgetTier===tier) && (!look || appearance(b).includes(look))
    && (!memory || partsFor(b).some(p => capacity(p)>=Number(memory))))
  function clear() { setTier(''); setLook(''); setMemory('') }
  const groups = planGroups(builds)
  const filtered = Boolean(tier || look || memory)
  return <div className="plan-browser">
    {!onlyBuildId && <>
      <div className="category-toolbar">
        <label>Build type<select id="budget-tier" value={tier} onChange={e=>setTier(e.target.value)}>
          <option value="">All build types</option>
          {planGroups(members).map(group=><optgroup key={group.name} label={group.name}>
            {unique(group.items.map(b=>b.budgetTier)).map(t=><option key={t}>{t}</option>)}
          </optgroup>)}
        </select></label>
        <label>Minimum RAM<select value={memory} onChange={e=>setMemory(e.target.value)}>
          <option value="">Any capacity</option>
          {[...new Set(members.flatMap(partsFor).map(capacity).filter(Boolean))].sort((a,b)=>a-b).map(n=><option key={n} value={n}>{n} GB</option>)}
        </select></label>
        <label>Appearance<select id="appearance" value={look} onChange={e=>setLook(e.target.value)}>
          <option value="">All styles</option>{looks.map(l=><option key={l}>{l}</option>)}
        </select></label>
      </div>
      <div className="plan-links">
        {groups.map(group=><a key={group.name} href={'#'+group.items[0].id}>{group.name} ({group.items.length})</a>)}
        {filtered&&<button type="button" onClick={clear}>Reset filters</button>}
        {category.showsFps&&<a href="/guides/gaming-pc-guide/">Plan for your games →</a>}
      </div>
      {memory&&<p className="data-meta">Capacity filter only. Check software requirements separately.</p>}
    </>}
    <div aria-live="polite">
      {!builds.length&&<p>No configuration matches all filters. Try resetting them.</p>}
      {groups.map(group=><section className="plan-group" key={group.name}>
        {!onlyBuildId&&<div className="group-heading" id={group.items[0].id}><h2>{group.name}</h2>{descriptions[group.name]&&<p>{descriptions[group.name]}</p>}</div>}
        <div className={onlyBuildId?'build-grid one-build':'build-grid'}>
          {group.items.map(build=>{
            const parts=partsFor(build)
            const types=category.showsFps?['GPU','CPU','RAM']:category.id==='creative'?['RAM','GPU','SSD']:['RAM','SSD','CPU']
            const keyParts=types.flatMap(type=>parts.filter(p=>p.type===type))
            const sample=build.isSample||parts.some(p=>p.isSample)
            const href='/builds/'+build.id+'/'
            return <article className="build-card" key={build.id}>
              {!onlyBuildId&&<>
                <div className="status-line"><span>{build.budgetTier}</span>{sample&&<span className="sample-badge">Planning estimate</span>}</div>
                <div className="build-intro"><h3>{build.name}</h3><p className="build-target">{build.targetUser}</p></div>
                <ul className="key-parts">{keyParts.map(p=><li key={p.id}><strong>{p.type}</strong><span>{partSummary(p)}</span></li>)}</ul>
                {!!build.missingComponents?.length&&<p className="missing-parts">Unreported parts · {build.missingComponents.join(', ')}</p>}
                <div className="build-actions"><a className="primary" href={href}>View build</a><a href={href+'#customize'}>Customize</a></div>
              </>}
              {category.showsFps ? <p className="data-meta">Choose settings for your own games. Resolution is a target.</p> : <details className="build-more"><summary>Will it run my apps?</summary>
                <AppSuitability buildId={build.id} apps={catalog.apps.filter(a=>a.categoryId===category.id)} suitability={catalog.suitability} sampleContext={sample}/>
              </details>}
              {onlyBuildId?<BuildAdvice build={build} category={category} catalog={catalog}/>:
              <details className="build-more"><summary>Suitability and requirements</summary>
                <p>{summaries[build.id]}</p><ReferenceNotes build={build}/>
                <BuildAdvice build={build} category={category} catalog={catalog}/>
                <div className="style-tags"><span className="sample-badge">Style ideas</span>{appearance(build).map(tag=><span key={tag} data-finish={tag}>{tag}</span>)}</div>
              </details>}
            </article>
          })}
        </div>
      </section>)}
    </div>
  </div>
}

export function PlanFinder({catalog}){
  const [tasks,setTasks]=useState([])
  const [tier,setTier]=useState('')
  const plans=catalog.builds.filter(b=>!isStarter(b)&&!b.benchmarkBuildId)
  const selected=catalog.categories.filter(c=>tasks.includes(c.id))
  const matches=plans.filter(b=>(!tier||b.budgetTier===tier)&&tasks.every(t=>b.categoryIds.includes(t)))
  return <section className="plan-finder">
    <fieldset className={plans.length?'':'task-only'}><legend>Select one or more tasks</legend>
      {catalog.categories.map(c=><label key={c.id}><input type="checkbox" checked={tasks.includes(c.id)} onChange={e=>setTasks(e.target.checked?[...tasks,c.id]:tasks.filter(t=>t!==c.id))}/>{c.name}</label>)}
    </fieldset>
    {plans.length>0&&<label>Plan type<select value={tier} onChange={e=>setTier(e.target.value)}><option value="">All plan types</option>
      {[...new Set(plans.map(b=>b.budgetTier))].map(t=><option key={t}>{t}</option>)}
    </select></label>}
    <div className="shortlist" aria-live="polite">
      {!selected.length&&<p>Choose tasks to see the hardware for each one. Building your first PC? <a href="/#starter-builds">Compare starter builds →</a></p>}
      {selected.map(c=>{
        const refs=categoryMembers(catalog.builds,c.id)
        return <div key={c.id}>
          <p><a href={'/category/'+c.slug+'/'}>{c.name} →</a> · {c.priorities[0]}</p>
          <div className="task-references">{refs.map(b=><a href={'/builds/'+b.id+'/'} key={b.id}>{b.name}</a>)}</div>
        </div>
      })}
      {selected.length>0&&<small>These examples cover each task separately. Check your software requirements before buying.</small>}
      {plans.length>0&&selected.length>0&&<>
      <p>Plans covering your selections</p>
      {matches.map(b=><div key={b.id}><a href={'/builds/'+b.id+'/'}>{b.name} →</a>
        {tasks.map(t=>{
          const info=catalog.buildAdvice.builds[b.id]?.categories[t]
          return <p key={t}><strong>{catalog.categories.find(c=>c.id===t).name}</strong> · {(info?.status==='verified'&&info.why)||'Check the requirements for this workload.'}</p>
        })}</div>)}
      {!matches.length&&<p>No single plan covers every selection. Try another tier or browse individual categories.</p>}
      <small>Matches use task and plan labels. Confirm application requirements and compatibility separately.</small>
      </>}
    </div>
  </section>
}
