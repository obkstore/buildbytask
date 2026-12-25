'use client'
import {useEffect,useMemo} from 'react'
import {useSearchParams,usePathname} from 'next/navigation'
import {unpackBenchmarks,explore,changeFilter,facets} from '../lib/benchmarkHelpers.mjs'
import BenchmarkTable from './BenchmarkTable'
export const benchmarkNote='Figures are compiled from independent published reviews. Each result lists the test build it was measured on. Your results will vary with CPU, RAM, drivers and game patches.'
export default function GpuPerGameFps({packed}){
  const data=useMemo(()=>unpackBenchmarks(packed),[packed])
  const params=useSearchParams(),pathname=usePathname()
  const {options,rigs,build,rows}=useMemo(()=>explore(data,params),[data,params])
  useEffect(()=>{
    if(!params.get('build')&&build){
      const next=new URLSearchParams(params)
      next.set('build',build)
      window.history.replaceState(null,'',pathname+'?'+next)
    }
  },[params,build,pathname])
  function update(key,value){
    const next=key?changeFilter(data,params,key,value):new URLSearchParams()
    window.history.replaceState(null,'',pathname+(next.size?'?'+next:''))
  }
  const summaries=data.suite_averages.filter(r=>r.build_id===build)
  return <>
    <div className="benchmark-filters">
      <label className="benchmark-search">Search measurements
        <input type="search" placeholder="Game, GPU, CPU, memory or rig ID" value={params.get('q')||''} onChange={e=>update('q',e.target.value)}/>
      </label>
      {facets.map(([name,,title])=><label key={name}>{title}
        <select value={params.get(name)||''} onChange={e=>update(name,e.target.value)}>
          <option value="">All {title==='GPU'?'GPUs':title.toLowerCase()+'s'}</option>
          {params.get(name)&&!options[name].includes(params.get(name))&&<option>{params.get(name)}</option>}
          {options[name].map(o=><option key={o}>{o}</option>)}
        </select></label>)}
      <label className="rig-select">Test build · {rigs.size} matching
        <select value={build} onChange={e=>update('build',e.target.value)}>
          {!rigs.has(build)&&<option value={build}>Select a matching test build</option>}
          {[...rigs.values()].map(b=><option value={b.id} key={b.id}>{b.gpu_card} · {b.cpu||'Unknown CPU'} · {b.ram||'Unknown RAM'} · {b.id}</option>)}
        </select>
      </label>
    </div>
    <div className="plan-links"><span role="status">{rows.length.toLocaleString('en-US')} {rows.length===1?'result':'results'} on this system · original order</span>
      <button type="button" onClick={()=>update()}>Clear filters</button>
      <a href="/guides/cs2-frame-lows/">How to read FPS →</a><a href="/compare/gpus/">GPU index →</a>
    </div>
    {rows.length?<BenchmarkTable rows={rows} data={data}/>:<p>No measurements match. Change the test system or clear the filters.</p>}
    {summaries.length>0&&<section><h2>Suite averages for {build}</h2>{summaries.map((row,i)=><dl key={i}>{Object.entries(row).map(([key,value])=><div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}</dl>)}</section>}
    <p className="benchmark-sources">{benchmarkNote}</p>
  </>
}
