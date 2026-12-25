'use client'
import {useId, useState} from 'react'
import BuildChip from './BuildChip'

const labels={'1920x1080':'1080p','2560x1440':'1440p','3440x1440':'1440p ultrawide','3840x2160':'4K'}
function pixels(size){
  const [width,height]=size.split('x').map(Number)
  return width*height || 0
}

function Metric({label,value,scale}){
  const number=Number(value)
  return <div>
    <dt>{label}</dt><dd>{value}</dd>
    {Number.isFinite(number)&&number>=0&&<div className="fps-meter" aria-hidden="true">
      <span style={{width:(100*number/scale)+'%'}}/>
    </div>}
  </div>
}

export default function GamingFps({preview,initialGame="",initialSize=""}){
  const group=useId()
  const [chosenGame,setGame]=useState(initialGame)
  const [chosenSize,setSize]=useState(initialSize)
  const results=preview?.results
  if(!results?.length)return <p className="data-meta">No published results match this build yet.</p>

  const games=[...new Set(results.map(row=>row.game))].sort()
  const game=chosenGame||results.find(r=>r.resolution===initialSize)?.game||results[0].game
  const matches=results.filter(row=>row.game===game)
  const sizes=[...new Set([...Object.keys(labels),...results.map(row=>row.resolution)])].sort((a,b)=>pixels(a)-pixels(b))
  const size=chosenSize||sizes.find(value=>matches.some(row=>row.resolution===value))
  const rows=matches.filter(row=>row.resolution===size)
  const scale=matches.reduce((peak,row)=>Math.max(peak,...[row.fps_avg,row.fps_low].map(Number).filter(Number.isFinite)),1)
  const first=results[0]
  const params=new URLSearchParams({gpu:first.gpu_id,build:first.build_id})
  return <section className="fps-preview" aria-label="Measured game results">
    <p className="data-meta">Published measurements · {first.gpu_id}</p>
    <label htmlFor={group}>Game</label>
    <select id={group} value={game} onChange={event=>{
      const next=event.target.value
      setGame(next)
      setSize(results.some(row=>row.game===next&&row.resolution===size)?size:'')
    }}>{games.map(title=><option key={title} value={title}>{title}</option>)}</select>
    <fieldset className="fps-sizes"><legend>Resolution</legend>
      {sizes.map(value=>{
        const available=matches.some(row=>row.resolution===value)
        return <label key={value}>
          <input type="radio" name={group} value={value} checked={size===value} onChange={()=>setSize(value)}/>
          <span className={available?'':'unmeasured'}>{labels[value]||value}{!available&&<small>No data</small>}</span>
        </label>
      })}
    </fieldset>
    <div aria-live="polite">
      {!rows.length?<p className="data-meta">This game has no measurement at {size} on this build.</p>:<>
        <p className="data-meta">{size.replace('x',' × ')} · Bars share a scale across resolutions for this game and build.</p>
        <ul className="fps-preview-list">{rows.map(row=><li key={row.id}>
          <h3>{row.preset||'Preset not reported'}</h3>
          <p className="data-meta">{['Ray tracing: '+(row.ray_tracing||'Not reported'),row.upscaling&&'Upscaling: '+row.upscaling,row.frame_generation&&'Frame generation: '+row.frame_generation].filter(Boolean).join(' · ')}</p>
          <dl className="fps-preview-values">
            <Metric label="Avg FPS" value={row.fps_avg} scale={scale}/>
            {row.fps_low!=null&&row.fps_low!==''&&<Metric label="1% low" value={row.fps_low} scale={scale}/>}
          </dl>
          {row.note&&<p className="data-meta">{row.note}</p>}
          <div className="preview-rig"><span>Tested on</span><BuildChip build={row.test_build}/></div>
        </li>)}</ul>
      </>}
    </div>
    <a className="library-link" href={'/benchmarks/gpus/?'+params.toString()}>See all benchmarks for this build →</a>
  </section>
}
