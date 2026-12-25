'use client'
import BuildChip from './BuildChip'
export default function BenchmarkTable({rows,data}){
  const build=data.builds.find(b=>b.id===rows[0]?.build_id)
  if(!build||rows.some(r=>r.build_id!==build.id))return null
  const low=rows.some(r=>r.fps_low!==null&&r.fps_low!==undefined&&r.fps_low!=='')
  return <div className="table-scroll measurements" role="region" tabIndex={0} aria-label={'Results on '+build.cpu}>
    <table><caption>{build.cpu} · {build.ram} · {build.id}</caption>
      <thead><tr>{['Game','GPU','Resolution','Settings','Avg FPS',...(low?['1% low']:[]),'Build'].map(c=><th scope="col" key={c}>{c}</th>)}</tr></thead>
      <tbody>{rows.map(r=><tr key={r.id}>
        <th scope="row">{r.game}</th><td>{r.gpu_id}</td><td>{r.resolution.replace('x',' × ')}</td>
        <td>{[r.preset,r.ray_tracing&&'RT: '+r.ray_tracing,r.upscaling&&'Upscaling: '+r.upscaling,r.frame_generation&&'Frame generation: '+r.frame_generation].filter(Boolean).join(' · ')}</td>
        <td className="metric"><span>Avg FPS</span>{String(r.fps_avg)}{r.note&&<small className="fps-note">{r.note}</small>}</td>
        {low&&<td className="metric"><span>1% low</span>{r.fps_low??'—'}</td>}
        <td><BuildChip build={r.test_build||build}/>{r.published&&<small className="fps-note">Published {r.published}</small>}</td>
      </tr>)}</tbody>
    </table></div>
}
