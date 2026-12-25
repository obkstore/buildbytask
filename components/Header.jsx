'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Brand, Icon } from './Icons'
import { rankedMatches } from '../lib/productSearch.mjs'
export default function Header({ search }) {
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const dialog = useRef(null)
  const trigger = useRef(null)
  const pathname = usePathname()
  function openSearch() { setMenu(false); setQuery(''); setSearchOpen(true); dialog.current.showModal() }
  useEffect(() => {
    function key(event) {
      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !dialog.current?.open && !['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) {
        event.preventDefault(); openSearch()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  const found=searchOpen && rankedMatches(search,query,([kind,name,,description])=>[name,kind,description||''])
  const links = [['Home','/'],['PC Builds','/builds/'],['Hardware','/hardware/'],['Laptops','/laptops/'],['Benchmarks','/benchmarks/gpus/'],['Guides','/guides/'],['About','/about/']]
  return <header className="mast"><div className="frame mast-inner"><Brand/>
    <nav className={menu ? 'topnav open' : 'topnav'} aria-label="Main navigation">{links.map(([name,url]) => <a key={url} onClick={()=>setMenu(false)} href={url} aria-current={(pathname===url || (name==='Hardware' && pathname.startsWith('/hardware/')) || (name==='Laptops' && pathname.startsWith('/laptops/')) || (name==='PC Builds' && (pathname.startsWith('/category/') || pathname.startsWith('/builds/')))) ? 'page' : undefined}>{name}</a>)}</nav>
    <div className="mast-actions"><button ref={trigger} className="search-button" onClick={openSearch} aria-label="Search site"><Icon name="search" size={16}/><span>Search site</span><kbd>/</kbd></button>
    <button className="menu-button" aria-label="Toggle navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}><Icon name={menu?'close':'menu'}/></button></div>
    <dialog ref={dialog} onClose={()=>{setSearchOpen(false);trigger.current?.focus()}} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}} aria-labelledby="search-title">
      <div className="dialog-content"><div className="dialog-top"><h2 id="search-title">Search site</h2><button className="icon-button" aria-label="Close search" onClick={()=>dialog.current.close()}><Icon name="close"/></button></div>
      <input aria-label="Search by keyword" placeholder="Try RTX 4070, MacBook, PUBG or a build" type="search" autoFocus value={query} onChange={e=>setQuery(e.target.value)}/>
      <div className="results" aria-live="polite">{!found ? null : found.length ? found.map(([kind,name,url])=><a onClick={()=>dialog.current?.close()} href={url||'/benchmarks/gpus/?'+new URLSearchParams({[kind.toLowerCase()]:name})} key={kind+name+(url||'')}><small>{kind}</small>{name}</a>) : <p>No matches. Try a component name or a shorter phrase.</p>}</div></div>
    </dialog></div></header>
}
