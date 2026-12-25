import fs from 'node:fs'
import path from 'node:path'
export { createBenchmarkHelpers } from './benchmarkHelpers.mjs'

function parseCsv(text) {
  const records=[]; let row=[], field='', quoted=false
  for(let i=0;i<text.length;i++){
    const c=text[i]
    if(quoted){if(c==='"'&&text[i+1]==='"'){field+='"';i++}else if(c==='"')quoted=false;else field+=c}
    else if(c==='"')quoted=true
    else if(c===','){row.push(field);field=''}
    else if(c==='\n'){row.push(field);records.push(row);row=[];field=''}
    else if(c!=='\r')field+=c
  }
  if(quoted)throw Error('Unclosed CSV quote')
  if(field||row.length){row.push(field);records.push(row)}
  const headers=records.shift()
  return records.filter(r=>r.some(Boolean)).map((r,i)=>{
    if(r.length!==headers.length)throw Error('Invalid CSV row '+(i+2))
    return Object.fromEntries(headers.map((h,j)=>[h,r[j]]))
  })
}
export function validateData(data){
  const builds=new Set(data.builds.map(b=>b.id)),gpus=new Set(data.gpus.map(g=>g.id))
  for(const r of data.results){
    if(!r.build_id||!builds.has(r.build_id))throw Error('Invalid build_id at result '+r.id)
    if(!r.gpu_id||!gpus.has(r.gpu_id))throw Error('Invalid gpu_id at result '+r.id)
    if(r.fps_avg===undefined||r.fps_avg===null||r.fps_avg==='')throw Error('Missing fps_avg at result '+r.id)
  }
  return data
}
/** Reads the original CSV in place; numeric strings remain unchanged.
 * @returns {import('./benchmarkHelpers.mjs').BenchmarkData}
 */
let previous
export function loadGpuPerGameFps(){
  const file=path.join(process.cwd(),'gpu_benchmarks.csv')
  const stat=fs.statSync(file)
  const key=[file,stat.mtimeMs,stat.size].join('|')
  if(previous?.key===key && previous.reader===fs.readFileSync)return previous.data
  const raw=parseCsv(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
  // The GPU class can differ from the test rig platform, e.g. a mobile GPU on a desktop bench.
  const componentPlatforms=new Map()
  for (const row of raw) {
    if (row.gpu_type && row.gpu_type!=='Desktop') componentPlatforms.set('GPU|'+row.gpu,row.gpu_type)
    if (row.platform && row.platform!=='Desktop') componentPlatforms.set('CPU|'+row.cpu,row.platform)
  }
  const builds=new Map(),gpus=new Map()
  const results=raw.map((r,i)=>{
    if(!r.build_id||!r.gpu||!r.average_fps)throw Error('Missing build, GPU or FPS in CSV row '+(i+2))
    const gpu_id=r.gpu // Exact name is the natural GPU key in this CSV.
    gpus.set(gpu_id,{id:gpu_id,name:r.gpu})
    const build={id:r.build_id,cpu:r.cpu,ram:r.ram||r.ram_gb,motherboard:r.motherboard,gpu_card:[r.gpu,r.gpu_variant].filter(Boolean).join(' '),gpu_driver:r.gpu_driver,pcie:r.gpu_pcie_generation,bios:r.bios,storage:r.storage,power_supply:r.power_supply,cpu_cooler:r.cpu_cooler,case:r.case,operating_system:r.operating_system,system_model:r.system_model,completeness:[r.cpu,r.ram,r.motherboard,r.gpu_driver,r.bios,r.operating_system].every(Boolean)?'full':'partial'}
    if(!builds.has(build.id))builds.set(build.id,build)
    return {id:i+1,build_id:r.build_id,test_build:build,gpu_id,game:r.game,resolution:r.width+'x'+r.height,preset:r.graphics_preset,ray_tracing:r.hardware_ray_tracing,upscaling:[r.upscaler,r.scaling_mode].filter(Boolean).join(' · '),frame_generation:r.frame_generation,fps_avg:r.average_fps,fps_low:/^(1% low FPS|1st percentile FPS|99th percentile frame time converted to FPS)$/.test(r.low_fps_metric)?r.low_fps:null,note:r.fps_cap?'Frame cap: '+r.fps_cap:'',published:r.test_published_date}
  })
  const data=validateData({gpus:[...gpus.values()],builds:[...builds.values()],results,suite_averages:[]})
  previous={key,reader:fs.readFileSync,data,componentPlatforms}
  return data
}

export function benchmarkPlatforms() {
  loadGpuPerGameFps()
  return previous.componentPlatforms
}
