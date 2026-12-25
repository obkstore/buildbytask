/** @typedef {{id:string,name:string}} GPU */
/** @typedef {{id:string,cpu:string,ram:string,completeness:string,[key:string]:string}} Build */
/** @typedef {{id:number,build_id:string,gpu_id:string,game:string,resolution:string,preset:string,ray_tracing:string,upscaling:string,frame_generation:string,fps_avg:number|string,fps_low?:number|string|null,note?:string,published?:string}} Result */
/** @typedef {{gpus:GPU[],builds:Build[],results:Result[],suite_averages:object[]}} BenchmarkData */
/** @param {BenchmarkData} data */
export function createBenchmarkHelpers(data){
  return {
    /** @param {{gpu?:string,game?:string,resolution?:string,build?:string}} filters */
    getResults({gpu,game,resolution,build}={}){
      return data.results.filter(r=>(!gpu||r.gpu_id===gpu)&&(!game||r.game===game)&&(!resolution||r.resolution===resolution)&&(!build||r.build_id===build))
    },
    /** @param {string} id */
    getBuild(id){return data.builds.find(b=>b.id===id)},
    /** @param {Result[]} rows */
    groupByBuild(rows=data.results){return Object.groupBy?Object.groupBy(rows,r=>r.build_id):rows.reduce((groups,r)=>{(groups[r.build_id]||=[]).push(r);return groups},{})}
  }
}


// Keep every driver revision, even when several share a build ID.
export function packBenchmarks(data) {
  const rigs=[], indexes=new Map()
  const fields=Object.keys(data.results[0]||{})
  const results=data.results.map(row=>{
    const key=JSON.stringify(row.test_build)
    if(!indexes.has(key))indexes.set(key,rigs.push(row.test_build)-1)
    return fields.map(k=>k==='test_build'?indexes.get(key):row[k])
  })
  return {fields,rigs,results,suite_averages:data.suite_averages}
}

export function unpackBenchmarks({fields,rigs,results,suite_averages}) {
  const builds=new Map(), gpus=new Map()
  const rows=results.map(values=>{
    const row={}
    fields.forEach((field,i)=>{row[field]=field==='test_build'?rigs[values[i]]:values[i]})
    if(!builds.has(row.build_id))builds.set(row.build_id,row.test_build)
    gpus.set(row.gpu_id,{id:row.gpu_id,name:row.gpu_id})
    return row
  })
  return {results:rows,builds:[...builds.values()],gpus:[...gpus.values()],suite_averages}
}

export const facets=[['gpu','gpu_id','GPU'],['game','game','Game'],['resolution','resolution','Resolution'],['preset','preset','Preset']]
export function explore(data,params) {
  const terms=(params.get('q')||'').toLowerCase().trim().split(/\s+/).filter(Boolean)
  let candidates=terms.length?data.results.filter(r=>{
    const text=[r.game,r.gpu_id,r.test_build.cpu,r.test_build.ram,r.build_id,r.resolution,r.preset].join(' ').toLowerCase()
    return terms.every(t=>text.includes(t))
  }):data.results
  const options={}
  for(const [key,field] of facets){
    options[key]=[...new Set(candidates.map(r=>r[field]).filter(Boolean))].sort()
    const value=params.get(key)
    if(value)candidates=candidates.filter(r=>r[field]===value)
  }
  const rigs=new Map()
  for(const r of candidates)if(!rigs.has(r.build_id))rigs.set(r.build_id,r.test_build)
  const build=params.get('build')||candidates[0]?.build_id||''
  return {options,rigs,build,rows:candidates.filter(r=>r.build_id===build)}
}

export function changeFilter(data,params,key,value) {
  const next=new URLSearchParams(params)
  if(value)next.set(key,value)
  else next.delete(key)
  if(key!=='build'){
    const index=facets.findIndex(([name])=>name===key)
    for(const [name] of facets.slice(index+1)){
      if(next.has(name)&&!explore(data,next).options[name].includes(next.get(name)))next.delete(name)
    }
    if(!explore(data,next).rigs.has(next.get('build')))next.delete('build')
  }
  return next
}
