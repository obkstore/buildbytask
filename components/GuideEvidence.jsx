import { getCatalog } from '../lib/catalog'
import { loadGpuPerGameFps } from '../lib/gpuData.mjs'
import BenchmarkTable from './BenchmarkTable'

export default function GuideEvidence({guide}) {
  const build=getCatalog().builds.find(b=>b.id===guide.build)
  const data=loadGpuPerGameFps()
  const rows=data.results.filter(r=>r.game===guide.game&&r.published===guide.measured&&
    r.build_id===build?.benchmarkBuildId&&r.gpu_id===build.benchmarkGpuId&&
    (!guide.resolution||r.resolution===guide.resolution))
  if(!rows.length)throw Error('Review the missing benchmark selection in '+guide.slug)
  const params=new URLSearchParams({gpu:build.benchmarkGpuId,game:guide.game,build:build.benchmarkBuildId})
  if(guide.resolution)params.set('resolution',guide.resolution)
  return <section className="guide-evidence" aria-label="Benchmark example">
    <strong className="measurement">Published measurements · {guide.game}</strong>
    <BenchmarkTable rows={rows} data={{builds:[rows[0].test_build]}}/>
    <p>Each row comes from an independent published review. Open the CPU and memory label for the exact test system. Game updates, drivers and hardware can change your results.</p>
    <a href={'/benchmarks/gpus/?'+params}>Explore these measurements →</a>
  </section>
}
