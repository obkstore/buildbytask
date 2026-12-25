import report from '../../../src/generated/blender-scores.json'
import blenderSource from '../../../src/generated/blender_open_data_4_5_0.json'
import gaming from '../../../src/generated/gaming-benchmarks.json'
import gamingDisplay from '../../../src/generated/gaming-benchmark-display.json'
import dataQuality from '../../../src/generated/data-quality.json'
import BlenderScores from '../../../components/BlenderScores'
import PublicGamingBenchmarks, {BenchmarkViewTabs, SyntheticBenchmarks} from '../../../components/PublicGamingBenchmarks'
import BlenderSourceCatalog from '../../../components/BlenderSourceCatalog'
import {metadata as pageMeta} from '../../../lib/site'

export const metadata = pageMeta('PC benchmark library', 'Choose measured game runs or Blender rendering scores. Inspect the source, method and conditions behind each result.', '/benchmarks/gpus/')

const archiveDate = value => String(value || '').match(/\d{4}-\d{2}-\d{2}/)?.[0] || 'date unavailable'

export default function Benchmarks() {
  const {groups, blenderVersion, url} = report
  const count = groups.reduce((total, item) => total + item.sampleSize, 0)
  const measuredRuns = gamingDisplay.records.filter(row => row.evidence === 'measured' && row.type !== 'synthetic').length
  const modeledEstimates = gamingDisplay.records.filter(row => row.evidence === 'modeled' && row.type === 'game').length
  const syntheticRuns = gamingDisplay.records.filter(row => row.type === 'synthetic').length
  return <section className="catalog-page frame benchmark-page">
    <header className="benchmark-hero">
      <div className="benchmark-hero-copy">
        <div className="benchmark-kicker">Benchmark library · evidence you can inspect</div>
        <h1>What do you want to check?</h1>
        <p className="dek">Start with measured game runs or Blender rendering scores. Each result keeps its evidence label, source and available conditions visible.</p>
      </div>
      <aside className="benchmark-hero-panel" aria-label="Benchmark coverage">
        <span className="benchmark-panel-label">Current coverage</span>
        <strong>{measuredRuns}</strong><span>measured game and workload runs</span>
        <strong>{modeledEstimates}</strong><span>modeled game estimates</span>
        <div className="benchmark-panel-rule" />
        <strong>{syntheticRuns}</strong><span>synthetic test runs</span>
        <div className="benchmark-panel-rule" />
        <strong>{groups.length}</strong><span>Blender device and backend pairs</span>
      </aside>
    </header>

    <BenchmarkViewTabs
      games={<section id="gaming-benchmarks" className="benchmark-section benchmark-section-dark">
        <div className="benchmark-section-heading"><div><span className="benchmark-section-label">Games</span><h2>FPS by game, GPU and test bench</h2></div><span className="benchmark-status">Measured by default</span></div>
        <p className="benchmark-lede">Choose a game and resolution first, then add a GPU when you want to compare devices. Results are labeled measured or modeled, and each card shows the conditions available in the source.</p>
        <PublicGamingBenchmarks report={gaming} display={gamingDisplay} sourceRowCount={dataQuality.gamingCsv.totalRows} />
        <div className="benchmark-check-grid benchmark-check-grid-compact">
          <a className="benchmark-check-card" href="/guides/cs2-frame-lows/"><span className="benchmark-card-eyebrow">Competitive play</span><h3>CS2 frame-time check</h3><p>Repeat the same section, resolution, preset and capture interval to see where low frames appear.</p><span className="benchmark-card-link">Read the guide →</span></a>
          <a className="benchmark-check-card" href="/guides/cyberpunk-rt/"><span className="benchmark-card-eyebrow">Ray tracing</span><h3>Cyberpunk 2077 comparison</h3><p>Keep the game version, scene, driver and upscaling mode fixed when you compare a graphics card.</p><span className="benchmark-card-link">Read the guide →</span></a>
          <a className="benchmark-check-card" href="/guides/gaming-pc-guide/"><span className="benchmark-card-eyebrow">Planning</span><h3>Choose a game target</h3><p>Match the GPU, processor and monitor before treating any frame-rate number as useful evidence.</p><span className="benchmark-card-link">Plan a gaming PC →</span></a>
        </div>
      </section>}
      synthetic={<SyntheticBenchmarks report={gaming} display={gamingDisplay} />}
      rendering={<section id="render-scores" className="benchmark-section benchmark-render-section">
        <div className="benchmark-section-heading"><div><span className="benchmark-section-label">Rendering</span><h2>Blender {blenderVersion} render scores</h2></div><a className="library-link" href="/compare/gpus/">Compare two devices →</a></div>
        <p className="benchmark-lede">A Blender score is the median Cycles render rate from complete submissions. Higher values mean more rendering samples per minute for this workload.</p>
        <div className="coverage"><span><strong>{groups.length}</strong> device and backend pairs</span><span><strong>{count.toLocaleString('en-US')}</strong> submissions</span></div>
        <p className="benchmark-explainer"><strong>Blender score</strong> is the median of summed samples per minute for each complete submission. Groups require at least {report.minimumSampleSize} submissions, using the existing method unchanged.</p>
        <BlenderScores groups={groups} />
        <details id="how-we-publish" className="fit-detail benchmark-source-details"><summary>Sources, licenses and method</summary>
          <div className="benchmark-source-details-body">
            <p>We sum samples per minute across Classroom, Junkshop and Monster for each complete single-device submission. Each row shows the median for one device name and rendering backend, with at least {report.minimumSampleSize} submissions. Larger samples may include several runs from the same computer.</p>
            <p>Community systems vary in cooling, drivers and power limits. These scores measure Cycles rendering only. Game frame rates, video export times and simulation speeds need separate tests.</p>
            <p>Blender Open Data snapshot {archiveDate(report.archive)} · <a href={url}>Blender Open Data</a> · <a href="https://opendata.blender.org/about/">Scoring method</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</a></p>
            <BlenderSourceCatalog groups={blenderSource.groups} />
          </div>
        </details>
      </section>}
    />
  </section>
}
