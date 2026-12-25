export default function ReferenceNotes({build}){
  if(!build.benchmarkBuildId)return null
  return <section className="notice"><p><strong>Benchmark reference configuration</strong> · {build.benchmarkBuildId}</p>
    <p>{build.workloadNotes.fit}</p><p><strong>Priorities:</strong> {build.workloadNotes.priorities}</p>
    {!!build.missingComponents.length&&<p><strong>Not reported in the source:</strong> {build.missingComponents.join(', ')}. Confirm these components before treating this as a complete parts list.</p>}
    {build.workloadNotes.sourceUrl&&<a href={build.workloadNotes.sourceUrl} target="_blank" rel="noopener noreferrer">Official application requirements</a>}
    <p>Suitability is based on the reported hardware; application performance has not been measured here.</p>
  </section>
}

