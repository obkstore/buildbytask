'use client'

import {useEffect, useMemo, useState} from 'react'
import {availableChoices, comparisonDifferenceFields, filterDisplayRows, gameChoices, sanitizeFilters} from '../lib/benchmarkDisplay.mjs'

const pageSize = 50
const initialFilters = {q: '', game: '', gpu: '', resolution: '', preset: '', upscaling: '', frameGeneration: '', kind: 'measured', testBench: '', sort: 'fps'}
const formatFps = value => Number.isFinite(value) ? value.toFixed(1) : 'Not listed'
const formatSnapshot = value => {
  if (!value) return 'Snapshot date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? String(value) : `Snapshot ${date.toLocaleDateString('en-US', {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'})}`
}
const evidenceLabel = row => row.evidence === 'modeled' ? 'Modeled estimate' : row.type === 'synthetic' ? 'Measured synthetic test' : 'Measured game run'

export function BenchmarkViewTabs({games, synthetic, rendering}) {
  const [view, setView] = useState('games')
  const views = ['games', 'synthetic', 'rendering']
  useEffect(() => {
    const readView = () => views.includes(new URLSearchParams(window.location.search).get('view')) ? new URLSearchParams(window.location.search).get('view') : 'games'
    setView(readView())
    const onPopState = () => setView(readView())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])
  const selectView = (next, event) => {
    event.preventDefault()
    const url = new URL(window.location.href)
    url.searchParams.set('view', next)
    window.history.pushState({view: next}, '', url)
    setView(next)
  }
  const panels = {games, synthetic, rendering}
  return <div className="benchmark-view-tabs">
    <div className="benchmark-view-tablist" role="tablist" aria-label="Benchmark type">
      {views.map(key => <a key={key} id={`benchmark-view-${key}-tab`} className={`benchmark-view-tab ${view === key ? 'is-active' : ''}`} href={`/benchmarks/gpus/?view=${key}`} role="tab" aria-selected={view === key} aria-controls={`benchmark-view-${key}`} onClick={event => selectView(key, event)}>{key === 'games' ? 'Games' : key === 'synthetic' ? 'Synthetic tests' : 'Rendering'}</a>)}
    </div>
    {views.map(key => <div key={key} id={`benchmark-view-${key}`} role="tabpanel" aria-labelledby={`benchmark-view-${key}-tab`} hidden={view !== key}>{panels[key]}</div>)}
  </div>
}

function ResultCard({row, selected = false, onToggle = () => {}, showCompare = true}) {
  const modeled = row.evidence === 'modeled'
  return <article className={`gaming-result-card ${modeled ? 'is-modeled' : 'is-measured'}`}>
    <div className="gaming-result-card-top"><span className="gaming-proof" data-proof-level={row.proofLevel}>{evidenceLabel(row)}</span><span>{row.gameVersion ? `Version ${row.gameVersion}` : 'Game version not listed'}</span></div>
    <h4>{row.game}</h4>
    <p className="gaming-plain-description"><strong>Game</strong> {row.gameDescription}</p>
    <p className="gaming-plain-description"><strong>GPU</strong> {row.gpuDescription}</p>
    <dl className="gaming-result-facts">
      <div><dt>GPU</dt><dd>{row.gpu}</dd></div>
      <div><dt>Display</dt><dd>{row.resolution} · {row.preset}</dd></div>
      <div><dt>Upscaling</dt><dd>{row.upscaling || 'Not listed'} · Frame generation {row.frameGeneration ? 'on' : 'off'}</dd></div>
      <div><dt>FPS</dt><dd><strong>{formatFps(row.avgFps)}</strong> average · <strong>{formatFps(row.onePercentLow)}</strong> 1% low</dd></div>
    </dl>
    <details className="gaming-conditions"><summary>{row.testBench || 'Test bench not listed'}</summary><dl><div><dt>CPU</dt><dd>{row.cpu || 'Not listed'}</dd></div><div><dt>Memory</dt><dd>{row.memoryGb ? `${row.memoryGb} GB ` : ''}{row.memory || 'Not listed'}</dd></div><div><dt>OS</dt><dd>{row.osDetail || row.os || 'Not listed'}</dd></div><div><dt>API and capture</dt><dd>{[row.graphicsApi, row.captureMethod].filter(Boolean).join(' · ') || 'Not listed'}</dd></div><div><dt>Driver</dt><dd>{row.driver || 'Not listed'}</dd></div><div><dt>Runs</dt><dd>{row.runs ?? 'Not listed'}</dd></div></dl></details>
    {showCompare && <label className="gaming-compare-check"><input type="checkbox" checked={selected} onChange={() => onToggle(row)} /> Compare this result</label>}
  </article>
}

function ComparisonPanel({rows, onClear}) {
  if (!rows.length) return null
  const kinds = new Set(rows.map(row => row.evidence))
  const differences = comparisonDifferenceFields(rows)
  return <section className="gaming-comparison" aria-labelledby="gaming-comparison-title">
    <div className="gaming-comparison-heading"><div><span className="benchmark-section-label">Comparison</span><h3 id="gaming-comparison-title">{rows.length} of 4 results selected</h3></div><button type="button" className="outline-action" onClick={onClear}>Clear comparison</button></div>
    {kinds.size > 1 && <p className="gaming-warning" role="alert">This comparison mixes measured runs and modeled estimates. Treat the numbers as different evidence types and compare within one type for a like-for-like result.</p>}
    {differences.length > 0 && <p className="gaming-warning" role="status">Conditions differ for {differences.join(', ')}. GPU differences are expected and are not treated as a warning.</p>}
    <div className="gaming-comparison-grid">{rows.map(row => <div className="gaming-comparison-item" key={row.id}><strong>{row.gpu}</strong><span>{row.game} · {row.resolution} · {row.preset}</span><b>{formatFps(row.avgFps)} average FPS</b><small>{evidenceLabel(row)}</small></div>)}</div>
  </section>
}

function Requirements({requirements, requirementsState, requirementsPage, setRequirementsPage, filteredRequirements, requirementPages, selectedSynthetic, retryRequirements}) {
  const visible = filteredRequirements.slice(requirementsPage * pageSize, (requirementsPage + 1) * pageSize)
  return <section className="gaming-requirements" aria-labelledby="gaming-requirements-title">
    <span className="benchmark-section-label">Game requirements</span><h3 id="gaming-requirements-title">Minimum and recommended hardware</h3>
    <p>These fields come from the requirements source. Recommended hardware is a target, not a maximum. FPS values appear only when the source provides a clear GPU and settings pairing, and they are labelled estimates.</p>
    {requirementsState === 'loading' && <p className="gaming-loading" role="status">Loading game requirements…</p>}
    {requirementsState === 'error' && <p className="gaming-error" role="alert">The game requirements could not be loaded. <button type="button" className="inline-button" onClick={retryRequirements}>Try again</button></p>}
    {requirementsState === 'ready' && !visible.length && <p className="gaming-empty">{selectedSynthetic ? 'Synthetic tests do not have game minimum or recommended hardware.' : 'No game requirements match those choices.'}</p>}
    {requirementsState === 'ready' && visible.length > 0 && <>
      <div className="table-scroll requirements-table-wrap" role="region" tabIndex={0} aria-label="Game minimum and recommended requirements"><table className="requirements-table"><caption>Game requirements from the source snapshot</caption><thead><tr><th scope="col">Game</th><th scope="col">Minimum</th><th scope="col">Recommended</th><th scope="col">FPS estimate</th><th scope="col">Source</th></tr></thead><tbody>{visible.map(row => <tr key={`${row.id}-${row.name}`}><th scope="row" data-label="Game">{row.name}<small>{row.releaseYear || 'Release year unavailable'}</small></th><td data-label="Minimum"><strong>{row.minimum?.gpu || 'Not listed by source'}</strong><small>{row.minimum?.cpu || 'CPU not listed'}{row.minimum?.ramGb != null ? ` · ${row.minimum.ramGb} GB RAM` : ' · RAM not listed'}</small></td><td data-label="Recommended"><strong>{row.recommended?.gpu || 'Not listed by source'}</strong><small>{row.recommended?.cpu || 'CPU not listed'}{row.recommended?.ramGb != null ? ` · ${row.recommended.ramGb} GB RAM` : ' · RAM not listed'}</small></td><td data-label="FPS estimate">GPU and settings pairing not provided</td><td data-label="Source"><a href={row.pageUrl} target="_blank" rel="noopener noreferrer">PCGameBenchmarks ↗</a></td></tr>)}</tbody></table></div>
      {filteredRequirements.length > pageSize && <nav className="gaming-pagination" aria-label="Game requirements pages"><button type="button" className="outline-action" disabled={requirementsPage === 0} onClick={() => setRequirementsPage(value => Math.max(0, value - 1))}>Previous</button><span>Page {requirementsPage + 1} of {requirementPages} · {filteredRequirements.length.toLocaleString('en-US')} requirement records</span><button type="button" className="outline-action" disabled={requirementsPage >= requirementPages - 1} onClick={() => setRequirementsPage(value => Math.min(requirementPages - 1, value + 1))}>Next</button></nav>}
    </>}
  </section>
}

export default function PublicGamingBenchmarks({report, display, sourceRowCount = 0}) {
  const {source, sources = []} = report
  const modelSource = sources.find(item => item.license && /model/i.test(item.method || '')) || sources[0]
  const records = display.records.filter(row => row.type === 'game')
  const measuredCount = records.filter(row => row.evidence === 'measured').length
  const modeledCount = records.filter(row => row.evidence === 'modeled').length
  const [draftFilters, setDraftFilters] = useState(initialFilters)
  const [appliedFilters, setAppliedFilters] = useState(initialFilters)
  const [showResults, setShowResults] = useState(false)
  const [comparison, setComparison] = useState([])
  const [requirements, setRequirements] = useState(null)
  const [requirementsState, setRequirementsState] = useState('idle')
  const [requirementsPage, setRequirementsPage] = useState(0)
  const [requirementsAttempt, setRequirementsAttempt] = useState(0)

  useEffect(() => {
    if (!showResults || requirements || requirementsState === 'loading') return undefined
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)
    setRequirementsState('loading')
    fetch('/data/pc-game-fps-games/requirements.json', {signal: controller.signal, cache: 'force-cache'})
      .then(response => { if (!response.ok) throw new Error('Requirements catalog request failed'); return response.json() })
      .then(rows => { setRequirements(Array.isArray(rows) ? rows : []); setRequirementsState('ready') })
      .catch(() => { setRequirements([]); setRequirementsState('error') })
      .finally(() => clearTimeout(timeout))
    return () => { clearTimeout(timeout); controller.abort() }
  }, [showResults, requirements, requirementsAttempt])

  const choices = useMemo(() => availableChoices(records, draftFilters), [records, draftFilters])
  const filtered = useMemo(() => showResults ? filterDisplayRows(records, appliedFilters) : [], [appliedFilters, records, showResults])
  const sourceAliases = useMemo(() => new Map(records.map(row => [row.game, row.sourceGame])), [records])
  const filteredRequirements = useMemo(() => {
    if (!requirements || !showResults) return []
    const query = appliedFilters.q.trim().toLowerCase()
    const sourceGame = sourceAliases.get(appliedFilters.game)
    const rows = requirements.filter(row => {
      if (sourceGame && row.name !== sourceGame && row.name !== appliedFilters.game) return false
      const searchable = [row.name, row.minimum?.gpu, row.minimum?.cpu, row.recommended?.gpu, row.recommended?.cpu].join(' ').toLowerCase()
      if (query && !searchable.includes(query)) return false
      if (appliedFilters.gpu && !searchable.includes(appliedFilters.gpu.toLowerCase())) return false
      return true
    })
    const seen = new Set()
    return rows.filter(row => {
      const key = [row.name, row.minimum?.gpu, row.minimum?.cpu, row.minimum?.ramGb, row.recommended?.gpu, row.recommended?.cpu, row.recommended?.ramGb].join('|')
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [appliedFilters, requirements, showResults, sourceAliases])
  const requirementPages = Math.max(1, Math.ceil(filteredRequirements.length / pageSize))
  const updateDraft = (key, value) => setDraftFilters(current => sanitizeFilters(records, {...current, [key]: value}, key === 'game'))
  const runSearch = event => {
    event?.preventDefault()
    const next = sanitizeFilters(records, draftFilters, Boolean(draftFilters.game))
    setDraftFilters(next)
    setAppliedFilters(next)
    setShowResults(true)
    setComparison([])
    setRequirementsPage(0)
  }
  const reset = () => {
    setDraftFilters(initialFilters)
    setAppliedFilters(initialFilters)
    setShowResults(false)
    setComparison([])
    setRequirementsPage(0)
  }
  const toggleComparison = row => setComparison(current => current.some(item => item.id === row.id) ? current.filter(item => item.id !== row.id) : current.length < 4 ? [...current, row] : current)
  const retryRequirements = () => {
    setRequirements(null)
    setRequirementsState('idle')
    setRequirementsAttempt(value => value + 1)
  }
  return <div className="public-gaming-library">
    <div className="gaming-library-summary" aria-label="Gaming benchmark evidence counts">
      <div><strong>{measuredCount}</strong><span>measured runs</span></div><div><strong>{modeledCount}</strong><span>modeled estimates</span></div><div><strong>{gameChoices(records).length}</strong><span>games</span></div><div><strong>{choices.gpu.length}</strong><span>GPUs to compare</span></div>
    </div>
    <p className="gaming-intro">Measured runs are the starting view. Choosing a game automatically includes every result for that game, including modeled estimates, so the dropdown cannot lead to an empty evidence set.</p>
    <form className="gaming-filters" aria-label="Choose gaming benchmark evidence" onSubmit={runSearch}>
      <label className="gaming-search">Search games<input type="search" value={draftFilters.q} placeholder="Try Fortnite, GTA V or Cyberpunk 2077" onChange={event => updateDraft('q', event.target.value)} /></label>
      <label>Game<select value={draftFilters.game} onChange={event => updateDraft('game', event.target.value)}><option value="">Any game</option>{choices.game.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
      <label>Resolution<select value={draftFilters.resolution} onChange={event => updateDraft('resolution', event.target.value)}><option value="">Any resolution</option>{choices.resolution.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
      <label>GPU (optional)<select value={draftFilters.gpu} onChange={event => updateDraft('gpu', event.target.value)}><option value="">Any GPU</option>{choices.gpu.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
      <label>Evidence<select value={draftFilters.kind} onChange={event => updateDraft('kind', event.target.value)}><option value="measured">Measured runs</option><option value="modeled">Modeled estimates</option><option value="all">Measured and modeled</option></select></label>
      <label>Preset<select value={draftFilters.preset} onChange={event => updateDraft('preset', event.target.value)}><option value="">Any preset</option>{choices.preset.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
      <label>Upscaling<select value={draftFilters.upscaling} onChange={event => updateDraft('upscaling', event.target.value)}><option value="">Any upscaling</option>{choices.upscaling.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
      <label>Frame generation<select value={draftFilters.frameGeneration} onChange={event => updateDraft('frameGeneration', event.target.value)}><option value="">Any setting</option><option value="true">On</option><option value="false">Off</option></select></label>
      <label>Sort results<select value={draftFilters.sort} onChange={event => updateDraft('sort', event.target.value)}><option value="fps">Highest average FPS</option><option value="game">Game name</option></select></label>
      <button type="submit" className="primary gaming-show-results">Show results</button><button type="button" className="outline-action gaming-reset" onClick={reset}>Reset</button>
    </form>
    {!showResults && <section className="gaming-start-state" aria-live="polite"><h3>Show measured game evidence</h3><p>Choose a game to see every available result for it, or leave the filters blank to browse measured runs. Filters with no matching results are cleared when you change game. Test conditions appear on each result card when the source supplies them.</p><button type="button" className="primary" onClick={runSearch}>Show results</button></section>}
    {showResults && <>
      <div className="gaming-results-bar"><strong role="status">{filtered.length.toLocaleString('en-US')} {filtered.length === 1 ? 'result' : 'results'}</strong><span>Average FPS is the typical frame rate. 1% low shows the slower moments that can feel like stutter.</span></div>
      <ComparisonPanel rows={comparison} onClear={() => setComparison([])} />
      <section className="gaming-runs" aria-labelledby="gaming-runs-title">
        <div className="gaming-section-heading"><div><span className="benchmark-section-label">FPS evidence</span><h3 id="gaming-runs-title">Measured runs and modeled estimates</h3></div><span className="gaming-selection-label">{appliedFilters.kind === 'measured' ? 'Measured runs selected' : appliedFilters.kind === 'modeled' ? 'Modeled estimates selected' : 'All available evidence'}</span></div>
        {filtered.length > 0 && <div className="gaming-result-grid">{filtered.map(row => <ResultCard key={row.id} row={row} selected={comparison.some(item => item.id === row.id)} onToggle={toggleComparison} />)}</div>}
        {!filtered.length && <div className="gaming-empty" role="status"><p>No benchmark results match those choices. A filter became incompatible with the selected game or evidence type.</p><button type="button" className="primary" onClick={reset}>Clear filters and start again</button></div>}
      </section>
      <Requirements requirements={requirements} requirementsState={requirementsState} requirementsPage={requirementsPage} setRequirementsPage={setRequirementsPage} filteredRequirements={filteredRequirements} requirementPages={requirementPages} selectedSynthetic={false} retryRequirements={retryRequirements} />
    </>}
    <details className="benchmark-source-details"><summary>Sources, licenses and method</summary><div className="benchmark-source-details-body"><p>Measured game runs are reproduced from <a href={source.tablesUrl}>Open GPU Benchmarks</a> under <a href={source.licenseUrl}>CC BY 4.0</a>. Modeled estimates come from <a href={modelSource?.sourceUrl}>PCGameBenchmarks</a> under <a href={modelSource?.licenseUrl}>CC BY 4.0</a>.</p><p>{formatSnapshot(source.snapshot)} · {source.release ? `Open GPU Benchmarks release ${source.release}` : 'Open GPU Benchmarks release unavailable'} · <a href={source.termsUrl}>Read source terms</a> · <a href={source.apiUrl}>View source API</a></p><p>Game requirements searches the complete {sourceRowCount.toLocaleString('en-US')}-record source snapshot. The display file retains all {display.report.displayRows} rows, including {display.report.incompleteRowCount} rows with incomplete context. Duplicate IDs and unknown classifications are reported in the generated display report.</p></div></details>
  </div>
}

export function SyntheticBenchmarks({report, display}) {
  const rows = display.records.filter(row => row.type === 'synthetic')
  const [query, setQuery] = useState('')
  const [gpu, setGpu] = useState('')
  const [limit, setLimit] = useState(24)
  const filtered = useMemo(() => rows.filter(row => !query || `${row.game} ${row.gpu} ${row.preset}`.toLowerCase().includes(query.toLowerCase())).filter(row => !gpu || row.gpu === gpu), [gpu, query, rows])
  const gpus = [...new Set(rows.map(row => row.gpu))].sort()
  return <section className="benchmark-section benchmark-section-dark synthetic-section">
    <div className="benchmark-section-heading"><div><span className="benchmark-section-label">Synthetic tests</span><h2>Controlled graphics workloads</h2></div><span className="benchmark-status">Separate from Games</span></div>
    <p className="benchmark-lede">A synthetic test runs a controlled scene or browser rendering path. Its FPS helps compare that workload on different GPUs, but it does not predict a game's FPS or provide game requirements.</p>
    <p className="benchmark-lede">The OpenBenchmarker Neon Flythrough source identifies this workload as synthetic. It remains available here so its measurements are clear and do not appear in the Games dropdown.</p>
    <div className="gaming-filters synthetic-filters" aria-label="Filter synthetic benchmark tests"><label className="gaming-search">Search synthetic tests<input type="search" value={query} placeholder="Try Neon Flythrough" onChange={event => { setQuery(event.target.value); setLimit(24) }} /></label><label>GPU<select value={gpu} onChange={event => { setGpu(event.target.value); setLimit(24) }}><option value="">Any GPU</option>{gpus.map(value => <option key={value} value={value}>{value}</option>)}</select></label></div>
    {filtered.length > 0 && <div className="gaming-result-grid">{filtered.slice(0, limit).map(row => <ResultCard key={row.id} row={row} showCompare={false} />)}</div>}
    {limit < filtered.length && <button type="button" className="primary synthetic-more" onClick={() => setLimit(value => value + 24)}>Show more synthetic results</button>}
    {!filtered.length && <p className="gaming-empty" role="status">No synthetic test results match that search. Clear the search to see the available workload.</p>}
    <div className="gaming-attribution"><strong>Source</strong><p><a href={report.source.tablesUrl}>Open GPU Benchmarks</a> · CC BY 4.0 · synthetic classification from the source's <code>game_type</code> field.</p></div>
  </section>
}
