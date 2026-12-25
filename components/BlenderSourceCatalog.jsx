'use client'

import {useMemo, useState} from 'react'

export default function BlenderSourceCatalog({groups}) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const pageSize = 50
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? groups.filter(row => `${row.deviceName} ${row.deviceType} ${row.scene}`.toLowerCase().includes(q)) : groups
  }, [groups, query])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages - 1)
  const visible = filtered.slice(current * pageSize, (current + 1) * pageSize)
  return <section className="blender-source-catalog" aria-labelledby="blender-source-catalog-title">
    <span className="benchmark-section-label">Complete CC0 snapshot</span>
    <h3 id="blender-source-catalog-title">{groups.length.toLocaleString('en-US')} Blender source groups</h3>
    <p>These are the complete source groups retained from the Blender 4.5.0 snapshot. The public score cards above use a separate normalized aggregation; this table keeps each device, backend, scene, median render time and sample count visible.</p>
    <label>Search device or backend<input type="search" value={query} placeholder="Try RTX 4070 or OPTIX" onChange={event => { setQuery(event.target.value); setPage(0) }}/></label>
    {visible.length > 0 && <div className="table-scroll" role="region" tabIndex={0} aria-label="Complete Blender source groups"><table><caption>Blender Open Data CC0 source groups</caption><thead><tr><th scope="col">Device</th><th scope="col">Backend</th><th scope="col">Scene</th><th scope="col">Median render seconds</th><th scope="col">Submissions</th></tr></thead><tbody>{visible.map((row, index) => <tr key={`${row.deviceName}-${row.deviceType}-${row.scene}-${index}`}><th scope="row" data-label="Device">{row.deviceName}</th><td data-label="Backend">{row.deviceType}</td><td data-label="Scene">{row.scene}</td><td data-label="Median render seconds">{Number(row.medianRenderSeconds).toLocaleString('en-US',{maximumFractionDigits:3})}</td><td data-label="Submissions">{row.sampleSize.toLocaleString('en-US')}</td></tr>)}</tbody></table></div>}
    {!visible.length && <p className="benchmark-empty" role="status">No Blender source groups match that search.</p>}
    <nav className="gaming-pagination" aria-label="Blender source pages"><button type="button" className="outline-action" disabled={current===0} onClick={() => setPage(value => Math.max(0,value-1))}>Previous</button><span>Page {current+1} of {pages} · {filtered.length.toLocaleString('en-US')} groups</span><button type="button" className="outline-action" disabled={current>=pages-1} onClick={() => setPage(value => Math.min(pages-1,value+1))}>Next</button></nav>
  </section>
}
