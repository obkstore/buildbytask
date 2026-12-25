import { compatibilityWarnings } from '../lib/buildPlanner.mjs'

export default function BuildCompatibility({build, parts}) {
  const warnings = compatibilityWarnings(parts)
  const evidence = build.compatibilityEvidence
  return <section className="build-compatibility" aria-labelledby="compatibility-title">
    <div className="status-line"><span id="compatibility-title">Compatibility result</span><strong className={warnings.length ? 'conflict' : 'compatibility-pass'}>{warnings.length ? 'Needs review' : 'Checked against catalog data'}</strong></div>
    {warnings.length ? <ul>{warnings.map(warning => <li key={warning}>{warning}</li>)}</ul> : <p>Socket, memory generation, case size and PSU reference limits passed for the listed parts.</p>}
    {evidence&&<p>GPU fit evidence: {evidence.gpuLengthMm} mm reference length · {evidence.gpuPowerConnector}. <a href={evidence.sourceUrl}>Manufacturer reference</a>. {evidence.note}</p>}
    <p className="data-meta">This check covers the documented reference board. Confirm the exact board-partner GPU dimensions, connector and BIOS support before ordering.</p>
  </section>
}
