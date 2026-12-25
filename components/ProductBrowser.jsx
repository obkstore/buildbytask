'use client'
import {useState,useEffect} from 'react'
import {Icon,PartIcon} from './Icons'
import ProductArt from './ProductArt'
import {labels,searchProducts} from '../lib/productSearch.mjs'

const empty={type:'',q:'',sort:'',specs:{}}
const inCategory=(p,type)=>type==='Hardware'?p.type!=='Laptop'&&!p.referenceOnly:!type||p.type===type
function choicesFor(products,type){
  const items=products.filter(p=>p.type===type)
  if(items.length<2)return []
  // Only offer shared fields. A missing retail spec is not a measured value.
  return Object.keys(items[0].specs)
    .filter(key=>items.every(p=>p.specs[key]))
    .map(key=>({
      key,values:[...new Set(items.map(p=>p.specs[key]))].sort((a,b)=>a.localeCompare(b,'en-US',{numeric:true}))
    })).filter(({values})=>values.length>1).slice(0,3)
}
export default function ProductBrowser({products,fixedType=''}) {
  const [filters,setFilters]=useState(null)
  const {type,q,sort,specs}=filters||{...empty,type:fixedType}
  const combined=!fixedType && products.some(p=>p.type==='Laptop') && products.some(p=>p.type!=='Laptop')
  const choices=choicesFor(products,type)
  const types=fixedType?[fixedType]:[...new Set([...Object.keys(labels),...products.map(p=>p.type)])].filter(t=>products.some(p=>p.type===t))
  useEffect(()=>{
    function sync(){
      const params=new URLSearchParams(location.search)
      const requested=params.get('type')
      const validType=(combined&&requested==='Hardware')||products.some(p=>p.type===requested)
      const type=fixedType||(validType?requested:'')
      const specs={}
      for(const {key,values} of choicesFor(products,type)){
        const value=params.get('spec.'+key)
        if(values.includes(value))specs[key]=value
      }
      setFilters({type,q:params.get('q')||'',specs,sort:params.get('sort')==='name'?'name':''})
    }
    sync()
    window.addEventListener('popstate',sync)
    return ()=>window.removeEventListener('popstate',sync)
  },[products,fixedType,combined])
  function update(changes) {
    const next={...empty,...filters,...changes}
    if(fixedType) next.type=fixedType
    if(type!==next.type) next.specs={}
    setFilters(next)
    const params=new URLSearchParams()
    for(const [key,value] of Object.entries(next)) if(value&&key!=='specs'&&!(fixedType&&key==='type')) params.set(key,value===true?'1':value)
    for(const [key,value] of Object.entries(next.specs))if(value)params.set('spec.'+key,value)
    history.replaceState(null,'',location.pathname+(params.size?'?'+params:''))
  }
  const matches=searchProducts(products,q,sort)
  const shown=matches.filter(p=>inCategory(p,type)&&Object.entries(specs).every(([key,value])=>!value||p.specs[key]===value))
  const categories=(fixedType?types:combined?['','Hardware',...types]:['',...types])
    .map(t=>({t,label:t==='Hardware'?'PC hardware':labels[t]||t||'All products',count:matches.filter(p=>inCategory(p,t)).length}))
    .filter(({t,count})=>!q.trim()||count||!t||t===type)
  return <>
    <div className="shop-tools">
      <label className="part-search"><Icon name="search" size={21}/><input type="search" aria-label="Search products" placeholder="Search by model or spec" value={q} onChange={e=>update({q:e.target.value})}/></label>
      <select aria-label="Product category" value={type} onChange={e=>update({type:e.target.value})}>{categories.map(({t,label,count})=><option key={t} value={t}>{label} ({count})</option>)}</select>
      <select aria-label="Product order" value={sort} onChange={e=>update({sort:e.target.value})}><option value="">{q.trim()?'Best match':'Photos first'}</option><option value="name">Name A–Z</option></select>
    </div>
    <div className="shelves" aria-busy={!filters}>
      <aside aria-label="Filter products by category">
        {categories.map(({t,label,count})=><button key={t} onClick={()=>update({type:t})} aria-pressed={t===type}>
          {t?<PartIcon type={t}/>:<Icon name="grid"/>}{label}<small>{count}</small>
        </button>)}
      </aside>
      <div>
        {choices.length>0&&<div className="spec-filters">
          {choices.map(({key,values})=><label key={key}>{key}
            <select value={specs[key]||''} onChange={e=>update({specs:{...specs,[key]:e.target.value}})}>
              <option value="">Any</option>
              {values.map(value=><option key={value} value={value}>{value}</option>)}
            </select>
          </label>)}
        </div>}
        <div className="shelf-meta">
          <strong role="status">{shown.length} {shown.length===1?'result':'results'}</strong>
          <button onClick={()=>update(empty)}>Reset</button>
        </div>
        <div className="shelf-grid" data-search={q.trim()?true:undefined}>{shown.map(p=>
          <a className="product-tile" href={'/products/'+p.id+'/'} key={p.id}>
            <ProductArt part={p}/>
            <div className="tile-info">
              <div className="status-line">{p.type} {p.referenceOnly&&<small>{p.referenceOnly} reference</small>} {p.kind==='Test configuration'&&<small>Test configuration</small>} {p.isSample&&<span className="sample-badge">Illustrative selection</span>}</div>
              <h2>{p.name}</h2>
              <p>{p.type==='Laptop'?[p.specs.Processor,p.specs.Memory,p.specs.Storage].join(' · '):Object.entries(p.specs).filter(([key])=>!['Benchmark name','Data status','Catalog role','Reference source'].includes(key)).slice(0,3).map(([key,value])=>key==='Cores'?value+' cores':value).join(' · ')||p.use}</p>
              <strong>View specifications <span aria-hidden="true">›</span></strong>
            </div>
          </a>)}</div>
        {!shown.length&&<div className="empty-shelf"><h2>No matching products</h2><p>Try a shorter model name or clear your filters.</p><button className="outline-action" onClick={()=>update(empty)}>Clear filters</button></div>}
      </div>
    </div>
  </>
}
