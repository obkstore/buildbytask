'use client'
import {useRef,useId} from 'react'
export default function BuildChip({build}){
  const dialog=useRef(null),trigger=useRef(null),title=useId()
  if(!build)return null
  const ram=build.ram?.match(/\d+\s*[x×]\s*\d+\s*GB/i)?.[0] || build.ram
  const generation=build.ram?.match(/DDR[345](?:-\d+)?/i)?.[0]
  return <><button ref={trigger} type="button" className="build-chip" onClick={()=>dialog.current.showModal()}>{build.cpu||'CPU not reported'} · {ram||'RAM not reported'} {generation&&!ram.includes(generation)?generation:''} ↗</button>
    {['partial','cpu_only'].includes(build.completeness)&&<small className="sample-badge">partial build info</small>}
    <dialog className="build-drawer" ref={dialog} aria-labelledby={title} onClose={()=>trigger.current?.focus()} onClick={event=>{if(event.target===dialog.current)dialog.current.close()}}>
      <button type="button" onClick={()=>dialog.current.close()} aria-label="Close test build">Close</button><h2 id={title}>Test build</h2>
      <dl>{Object.entries(build).map(([key,value])=><div key={key}><dt>{key.replaceAll('_',' ')}</dt><dd>{value||'Not reported'}</dd></div>)}</dl>
    </dialog></>
}
