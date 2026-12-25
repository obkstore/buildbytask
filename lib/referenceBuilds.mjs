import { loadGpuPerGameFps } from './gpuData.mjs'
const byDataset=new WeakMap()
function resultsFor(data, id) {
  if(!byDataset.has(data)){
    const index=new Map()
    for(const row of data.results){
      if(!index.has(row.build_id))index.set(row.build_id,[])
      index.get(row.build_id).push(row)
    }
    byDataset.set(data,index)
  }
  return byDataset.get(data).get(id)||[]
}
const fields=[['cpu','CPU'],['gpu_card','GPU'],['motherboard','Motherboard'],['ram','RAM'],['storage','SSD'],['power_supply','PSU'],['case','Case'],['cpu_cooler','Cooler']]
export function addReferenceParts(catalog){
  const data=loadGpuPerGameFps()
  for(const build of catalog.builds.filter(b=>b.benchmarkBuildId)){
    const row=resultsFor(data,build.benchmarkBuildId).find(r=>(!build.benchmarkGpuId||r.gpu_id===build.benchmarkGpuId))
    if(!row)throw Error('Missing benchmark match for '+build.id+' ('+build.benchmarkBuildId+', '+(build.benchmarkGpuId||'any GPU')+')')
    const rig=row.test_build
    build.benchmarkGpuId=row.gpu_id
    build.parts=[];build.missingComponents=[]
    for(const [field,type] of fields){
      if(!rig[field]){build.missingComponents.push(type);continue}
      const id=build.benchmarkBuildId+'-'+field
      if(!catalog.parts.some(p=>p.id===id))catalog.parts.push({id,type,name:rig[field],shortSpec:'Reported in the benchmark test build.',image:'/images/placeholders/part.svg',illustrativeImage:true,affiliateUrl:null,isSample:false,benchmarkBuildId:rig.id})
      build.parts.push(id)
    }
  }
  return catalog
}
export function getGamingPreviews(catalog,category,onlyBuildId){
  if(!category.showsFps)return {}
  const data=loadGpuPerGameFps()
  const previews={}
  for(const build of catalog.builds){
    if(!build.categoryIds.includes(category.id)||(onlyBuildId&&build.id!==onlyBuildId))continue
    if(!build.benchmarkBuildId||!build.benchmarkGpuId)continue
    const results=resultsFor(data,build.benchmarkBuildId).filter(row=>row.gpu_id===build.benchmarkGpuId)
    if(results.length)previews[build.id]={results}
  }
  return previews
}
