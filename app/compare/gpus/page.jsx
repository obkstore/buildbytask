import report from '../../../src/generated/blender-scores.json'
import BlenderScores from '../../../components/BlenderScores'
import { metadata as pageMeta } from '../../../lib/site'

export const metadata=pageMeta('Compare two devices in Blender','Compare median Blender rendering throughput for two CPU or GPU configurations and check submission counts and rendering backends.','/compare/gpus/')
export default function Compare(){
  return <section className="catalog-page frame">
    <div className="benchmark-kicker">Blender Open Data · {report.blenderVersion}</div>
    <h1>Compare two devices</h1>
    <p className="dek">Choose a device and rendering backend on each side. Higher scores mean more samples per minute in Blender Cycles. These community results cannot predict your game frame rate.</p>
    <a className="library-link" href="/benchmarks/gpus/">All scores and methodology →</a>
    <BlenderScores groups={report.groups} compare/>
    <p>Median scores from at least {report.minimumSampleSize} complete single-device submissions per group. Hardware settings, software and cooling vary. <a href={report.url}>Blender Open Data, December 22, 2026 (CC0)</a></p>
  </section>
}
