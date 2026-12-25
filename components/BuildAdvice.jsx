import { safeLink, validDate, verifiedApp } from '../lib/performance'

const labels={recommended:'Recommended',minimum:'Minimum','not-suitable':'Not suitable'}
function sourced(value){
  return value?.status==='verified' && safeLink(value.sourceUrl) && validDate(value.lastVerified)
}

export default function BuildAdvice({build,category,catalog}){
  const entry=catalog.buildAdvice.builds[build.id]
  const info=entry?.categories[category.id]
  if(!info)return null
  const app=catalog.apps.find(a=>a.id===info.appId)
  const assessment=catalog.suitability.find(a=>a.buildId===build.id&&a.appId===info.appId) || info
  const ready=!entry.isSample&&!build.isSample&&!build.parts.some(id=>catalog.parts.find(p=>p.id===id)?.isSample)&&sourced(info)&&(category.showsFps || (app&&verifiedApp(app,assessment)))
  return <section className="fit-box">
    <div className="status-line"><strong>Good enough for you?</strong></div>
    {ready ? <>
      <strong className="fit-label" data-level={assessment.level}>{labels[assessment.level]}</strong>{app&&' · '+app.name}
      <p>{info.why}</p>
    </> : <p>{app ? 'Check '+app.name+' requirements for your version and workload.' : 'Check the game’s recommended hardware for your display settings.'}</p>}
    {ready&&<a href={info.sourceUrl}>Verified {info.lastVerified}</a>}
    <details><summary>Where to spend and where to save</summary>
      <p><strong>Spend on</strong> · {info.spend}</p><p><strong>Save</strong> · {info.save}</p>
    </details>
  </section>
}

export function BuildRecord({entry}){
  if(!entry)return null
  return <section className="build-record"><div className="status-line">
    <span>Last updated <time dateTime={entry.lastUpdated}>{entry.lastUpdated}</time></span>
    {entry.reviewer && entry.reviewer!=='Reviewer' ? <span>Reviewed by {entry.reviewer}</span> : null}</div>
    <details><summary>Changelog</summary><ul>{entry.changelog.map(line=><li key={line}>{line}</li>)}</ul></details>
    <p>Appearance concept · {entry.appearance.join(' / ')}</p>
  </section>
}

export function BuildChecks({checks}){
  return <section className="catalog-section"><h2>Small details checklist</h2>
    <ul className="small-checks">{checks.map(check=><li key={check}><label><input type="checkbox"/>{check}</label></li>)}</ul>
    <a href="/beginner/appearance/">Make it look good on a budget →</a>
  </section>
}
