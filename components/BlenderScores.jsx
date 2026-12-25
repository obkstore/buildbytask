'use client'
import { useEffect, useState } from 'react'

const label=item=>item.deviceName+' · '+item.deviceType
const format=value=>value.toLocaleString('en-US',{maximumFractionDigits:1})
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
function Score({item,max,link}){
  return <article className="render-score">
    <small><span className="render-proof">Measured median</span> · {item.deviceType} · {format(item.sampleSize)} submissions</small>
    <h3>{item.deviceName}</h3>
    <strong>{format(item.score)}</strong> samples/min
    <p className="render-score-explainer">Blender score · median Cycles render rate for this device and backend.</p>
    <meter min={0} max={max} value={item.score} aria-label={item.deviceName+' median score'}/>
    {link&&<a href={'/compare/gpus/?'+new URLSearchParams({a:label(item)})}>Compare →</a>}
  </article>
}
function Comparison({groups}){
  const choices=[...groups].sort((a,b)=>label(a)<label(b)?-1:1)
  const byName=name=>choices.find(item=>label(item)===name)
  const defaults=['NVIDIA GeForce RTX 4070','NVIDIA GeForce RTX 4080'].map((name,i)=>choices.find(item=>item.deviceName===name&&item.deviceType==='OPTIX')||choices[i])
  const [pair,setPair]=useState(defaults)
  useEffect(()=>{
    const params=new URLSearchParams(location.search)
    if (params.has('a')||params.has('b')) setPair(old=>['a','b'].map((key,i)=>byName(params.get(key))||old[i]))
  },[])
  function change(i,value){
    const selected=pair.map((item,j)=>i===j?byName(value):item)
    setPair(selected)
    history.replaceState(null,'','?'+new URLSearchParams({a:label(selected[0]),b:label(selected[1])}))
  }
  const [a,b]=pair
  return <>
    <div className="benchmark-filters render-pair">{pair.map((item,i)=><div key={i}>
      <label>Device {i?'B':'A'}<select value={label(item)} onChange={e=>change(i,e.target.value)}>
        {choices.map(g=><option key={label(g)}>{label(g)}</option>)}
      </select></label>
      <Score item={item} max={Math.max(a.score,b.score)}/>
    </div>)}</div>
    <p className="notice" aria-live="polite">{a===b?'Choose two different devices or backends.':'Device B scored '+(b.score/a.score).toFixed(2)+' times as many samples per minute as device A.'}</p>
  </>
}
export default function BlenderScores({groups,compare=false}){
  const [query,setQuery]=useState('')
  const [backend,setBackend]=useState('')
  const [sort,setSort]=useState('score')
  const [limit,setLimit]=useState(24)
  useEffect(()=>{
    const params=new URLSearchParams(location.search)
    setQuery(params.get('gpu')||params.get('q')||'')
  },[])
  if(compare) return <Comparison groups={groups}/>
  const rows=groups.filter(item=>(!backend||item.deviceType===backend||(backend==='GPU'&&item.deviceType!=='CPU'))&&normalize(item.deviceName).includes(normalize(query)))
    .sort((a,b)=>b[sort]-a[sort])
  const max=Math.max(...rows.map(item=>item.score))
  function reset(){setQuery('');setBackend('');setSort('score');setLimit(24);history.replaceState(null,'',location.pathname)}
  return <>
    <div className="benchmark-filters render-filter">
      <label>Device<input type="search" placeholder="Try RTX 4070 or Ryzen" value={query} onChange={e=>{setQuery(e.target.value);setLimit(24)}}/></label>
      <label>Render backend<select value={backend} onChange={e=>{setBackend(e.target.value);setLimit(24)}}>
        <option value="">All devices</option><option value="GPU">All GPUs</option>
        {[...new Set(groups.map(item=>item.deviceType))].map(key=><option key={key}>{key}</option>)}
      </select></label>
      <label>Sort by<select value={sort} onChange={e=>setSort(e.target.value)}>
        <option value="score">Highest median</option><option value="sampleSize">Most submissions</option>
      </select></label>
      <button className="outline-action" onClick={reset}>Clear filters</button>
    </div>
    <h2 aria-live="polite">{rows.length?'Showing '+Math.min(rows.length,limit)+' of '+rows.length+' scores':'No matches. Try a shorter model name.'}</h2>
    <div className="render-results">{rows.slice(0,limit).map(item=><Score item={item} max={max} link key={label(item)}/>)}</div>
    {limit<rows.length&&<button className="primary" onClick={()=>setLimit(limit+24)}>Show more scores</button>}
  </>
}
