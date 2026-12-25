export default function UpgradePath({ build, catalog }) {
  const paths = catalog.upgrades.filter(path => path.fromBuildId === build.id)
  if(!paths.length)return null
  return <section className="catalog-section"><h2>Upgrade path</h2>
    {paths.map(path => {
      const next = catalog.builds.find(item => item.id === path.toBuildId)
      if (!next) return null
      const previousParts = build.parts.map(id => catalog.parts.find(part => part.id === id))
      const nextParts = next.parts.map(id => catalog.parts.find(part => part.id === id))
      const types = [...new Set([...previousParts, ...nextParts].map(part => part.type))]
      const changes = types.map(type => ({type, before: previousParts.filter(part => part.type === type), after: nextParts.filter(part => part.type === type)})).filter(row => row.before.map(part=>part.id).join() !== row.after.map(part=>part.id).join())
      return <article key={next.id} className="upgrade-card">
        <div className="status-line"><h3>{build.budgetTier} to {next.budgetTier}</h3>{(path.status !== 'verified' || [...previousParts,...nextParts].some(part=>part.isSample)) && <span className="sample-badge">Illustrative upgrade</span>}</div>
        <a href={'/builds/' + next.id + '/'}>{next.name}</a>
        <div className="table-scroll" role="region" aria-label="Parts changed in this upgrade" tabIndex={0}><table><caption>Parts that change</caption><thead><tr><th>Type</th><th>Current</th><th>Next build</th><th>Why</th></tr></thead><tbody>
          {changes.map(row=><tr key={row.type}><th scope="row">{row.type}</th><td>{row.before.map(part=>part.name).join(', ') || 'None'}</td><td>{row.after.map(part=>part.name).join(', ') || 'Removed'}</td><td>{path.reasons[row.type] || 'Check compatibility with the replacement parts.'}</td></tr>)}
        </tbody></table></div>
      </article>
    })}
  </section>
}

