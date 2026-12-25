import { isStarter } from '../lib/buildPlanner.mjs'
import { getPublicCatalog } from '../lib/catalog'

export default function NextStep({buildId,onBuild=false,generic=false}) {
  const {builds,categories}=getPublicCatalog()
  const build=builds.find(item=>item.id===buildId)
  if(generic)return <nav className="next-step" aria-label="Your next step">
    <h2>Your next step</h2>
    <ol>
      <li><a href="/guides/">Browse the guide library</a></li>
      <li><a href="/builds/">Review build categories</a></li>
      <li><a href="/products/">Review individual parts</a></li>
    </ol>
  </nav>
  if(!build)return <nav className="next-step"><h2>Your next step</h2><a href="/builds/">Choose your category</a></nav>
  const category=categories.find(item=>item.id===build.categoryIds[0])
  const path='/builds/'+buildId+'/'
  return <nav className="next-step" aria-label="Your next step">
    <h2>Your next step</h2>
    <ol>
      {isStarter(build)?<>
        <li><a href="/beginner/">Beginner Hub</a></li>
        <li><a href="/#starter-builds">Compare starter builds</a></li>
      </>:<>
        <li><a href="/builds/">Choose your category</a></li>
        <li><a href={'/category/'+category.slug+'/'}>Explore {category.name}</a></li>
      </>}
      <li>{onBuild?<a href="#customize">Customize the build</a>:<a href={path}>View the build</a>}</li>
      <li><a href={path+'#parts'}>Check parts</a></li>
    </ol>
  </nav>
}
