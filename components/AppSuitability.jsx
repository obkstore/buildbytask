import { verifiedApp, safeLink, validDate } from '../lib/performance'
const levels = { recommended: 'Recommended', minimum: 'Minimum', 'not-suitable': 'Not suitable' }
export default function AppSuitability({ buildId, apps, suitability, sampleContext = false }) {
  return <section className="app-suitability" aria-label="Application suitability">
    {!apps.length && <p>Check the application vendor’s current hardware requirements.</p>}
    {apps.map(app => {
      const assessment = suitability.find(item => item.buildId === buildId && item.appId === app.id)
      const verified = verifiedApp(app, assessment) && !sampleContext
      return <article className="app-assessment" key={app.id}>
        <h4>{app.name}</h4>
        {verified ? <>
          <span className="level-badge">{levels[assessment.level]}</span>
          <p>{assessment.note}</p>
          <dl className="requirements"><dt>Minimum requirements</dt><dd>{app.minRequirements}</dd><dt>Recommended requirements</dt><dd>{app.recommendedRequirements}</dd></dl>
        </> : <p>Check your version, operating system and workload against the vendor’s requirements. This configuration has no verified suitability rating.</p>}
        {safeLink(app.sourceUrl) && <a href={app.sourceUrl} target="_blank" rel="noopener">Official vendor requirements for {app.name}</a>}
        {verified&&validDate(app.lastVerified)&&<p className="data-meta">Last verified {app.lastVerified}</p>}
      </article>
    })}
  </section>
}

