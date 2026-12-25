'use client'
import {useEffect,useState} from 'react'
import {changePart, compatibilityNotes, compatibilityWarnings} from '../lib/buildPlanner.mjs'

import {Icon,PartIcon} from './Icons'

const pageSize=6
const normalize=value=>value.toLowerCase().replace(/[^a-z0-9]/g,'')

export default function BuildSearch({parts,initial=[],allowProductStart=false,omittedTypes=[]}) {
  const [page,setPage]=useState(0)
  const types=[...new Set(parts.map(p=>p.type))].sort()
  const [type,setType]=useState('CPU')
  const [query,setQuery]=useState('')
  const [chosen,setChosen]=useState(initial)
  const [startingPart,setStartingPart]=useState(null)
  const [previous,setPrevious]=useState(null)
  const [cpuName,setCpuName]=useState('')
  const [cpuSpec,setCpuSpec]=useState('')
  const [message,setMessage]=useState('')
  useEffect(()=>{
    if(!allowProductStart) return
    const id=new URLSearchParams(window.location.search).get('part')
    const part=parts.find(p=>p.id===id)
    if(part){
      setStartingPart(part)
      setChosen([part])
      setType(part.type)
      setMessage('Started with '+part.name)
    } else if(id) setMessage('That item cannot be added to a desktop build. Choose a desktop component below.')
  },[allowProductStart,parts])
  const terms=query.split(/\s+/).map(normalize).filter(Boolean)
  const matches=parts.filter(p=>{
    if(type&&p.type!==type)return false
    const value=normalize([p.type,p.name,p.shortSpec,p.summary,...Object.values(p.specs||{})].join(' '))
    return terms.every(term=>value.includes(term))
  })
  const start=page*pageSize
  const warnings=compatibilityWarnings(chosen)
  const notes=compatibilityNotes(chosen)
  function filter(category){
    setType(category)
    setQuery('')
    setPage(0)
  }
  function commit(next,notice){
    setPrevious(chosen)
    setChosen(next)
    setMessage(notice)
  }
  function add(part){
    const old=chosen.find(p=>p.type===part.type&&part.type!=='SSD')
    if(old&&!window.confirm('Replace '+old.name+' with '+part.name+' in your temporary list?'))return
    commit(changePart(chosen.filter(p=>p.id!==part.id),part),'Added '+part.name)
  }
  return <section className="custom-builder" id="customize" aria-labelledby="custom-title">
    <h2 id="custom-title">{allowProductStart?'Customize your build':'Customize this build'}</h2>
    <p>Changes stay on this page. Advice and measurements apply only to the original configuration.</p>
    {omittedTypes.length>0&&<p>The original list includes only selectable parts. Check the <a href="#parts">parts list</a> for {omittedTypes.join(', ')} details.</p>}
    <div className="worktable">
      <aside className="selection">
        <details open>
          <summary>Your parts <span>{chosen.length}</span></summary>
          {!chosen.length?<p className="no-parts">Choose your first part from the catalog. You can also enter a CPU you already own.</p>:
            <ul>{chosen.map(p=><li key={p.id}>
              <div><small>{p.type}</small>{p.isSample&&<span className="sample-badge">Illustrative selection</span>}
                <strong>{p.name}</strong>{p.id==='custom-cpu'&&p.shortSpec&&<span>{p.shortSpec}</span>}
              </div>
              <button type="button" aria-label={'Remove '+p.name} title={'Remove '+p.name} onClick={()=>commit(chosen.filter(item=>item.id!==p.id),'Removed '+p.name)}><Icon name="close" size={17}/></button>
            </li>)}</ul>}
          <div className="list-tools">
            <button type="button" disabled={!previous} onClick={()=>{setChosen(previous);setPrevious(null);setMessage('Change undone')}}>Undo</button>
            {(startingPart||initial.length>0)&&<button type="button" onClick={()=>commit(startingPart?[startingPart]:initial,'Original list restored')}>Restore original</button>}
            <button type="button" disabled={!chosen.length} onClick={()=>commit([],'List cleared')}>Start empty</button>
          </div>
        </details>
        <div role="status">{message&&<p>{message}</p>}{warnings.map(w=><p key={w} className="conflict">{w}</p>)}{notes.map(note=><p key={note}>{note}</p>)}</div>
        <p className="fit-note">Compatibility unverified. Check CPU support, BIOS, memory, power and physical clearance before buying.</p>
      </aside>
      <div className="picker">
        <div className="builder-controls">
          <label>Component category
            <select value={type} onChange={e=>filter(e.target.value)}>
              <option value="">All categories</option>{types.map(t=><option key={t}>{t}</option>)}
            </select>
          </label>
          <label>Search {type?'this category':'all parts'}
            <span><Icon name="search"/><input type="search" value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}} placeholder="Part name or spec"/></span>
          </label>
        </div>
        <div className="picker-pages">
          <span aria-live="polite">{matches.length>pageSize?(start+1)+'–'+Math.min(start+pageSize,matches.length)+' of ':''}{matches.length} {matches.length===1?'part':'parts'}</span>
          {matches.length>pageSize&&<>
            <button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
            <button disabled={start+pageSize>=matches.length} onClick={()=>setPage(page+1)}>Next</button>
          </>}
        </div>
        <ul className="builder-results">{matches.slice(start,start+pageSize).map(part=>{
          const selected=chosen.some(p=>p.id===part.id)
          const swap=part.type!=='SSD'&&chosen.some(p=>p.type===part.type)
          const action=selected?'Selected':swap?'Replace':'Add part'
          return <li key={part.id} data-selected={selected}>
            {part.image.startsWith('/images/placeholders/')?<PartIcon type={part.type}/>:
              <img className="part-thumb" src={part.image} width="64" height="52" loading="lazy" alt=""/>}
            <div><strong>{part.name}</strong><span>{part.summary||part.shortSpec}</span>
              {part.isSample&&<small className="sample-badge">Illustrative selection</small>}
            </div>
            <button type="button" disabled={selected} aria-label={action+' '+part.name} onClick={()=>add(part)}>{action}</button>
          </li>
        })}</ul>
        {!matches.length&&<div className="no-matches"><p>No parts match this search.</p><button onClick={()=>filter('')}>Show all parts</button></div>}
        {(type==='CPU'||!type)&&<details className="custom-cpu-entry">
          <summary>Add your own CPU</summary>
          <form onSubmit={e=>{
            e.preventDefault()
            if(cpuName.trim())add({id:'custom-cpu',type:'CPU',name:cpuName.trim(),shortSpec:cpuSpec.trim()})
          }}>
            <label>CPU name<input value={cpuName} onChange={e=>setCpuName(e.target.value)} placeholder="Processor model" required pattern=".*\S.*"/></label>
            <label>Specifications (optional)<input value={cpuSpec} onChange={e=>setCpuSpec(e.target.value)} placeholder="Socket, cores, or notes"/></label>
            <button type="submit">Use custom CPU</button>
          </form>
        </details>}
      </div>
    </div>
  </section>
}
