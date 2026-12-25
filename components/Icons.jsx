const paths = {
 gaming: <><path d="M8 6h8c3 0 4 2 5 6l1 5c.3 2-2 3-3.4 1.7L15 15H9l-3.6 3.7C4 20 1.7 19 2 17l1-5c1-4 2-6 5-6Z"/><path d="M6 10.5h4m-2-2v4m7-1h.1m2.4-2h.1"/></>,
 'it-programming': <path d="m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16"/>,
 engineering: <path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5"/>,
 creative: <><path d="m3 3 13 4 3 9-3 3-9-3zM3 3l7 7M14 21l7-7"/><circle cx="11.5" cy="11.5" r="2"/></>,
 'everyday-student': <><path d="m2 9 10-5 10 5-10 5zM6 11v6c4 3 8 3 12 0v-6M22 9v7"/></>,
 search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></>,
 clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></>,
 book: <><path d="M3 5h5c2 0 3 1 4 2 1-1 2-2 4-2h5v14h-5c-2 0-3 1-4 2-1-1-2-2-4-2H3zM12 7v14"/></>,
 chip: <><rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx=".5"/><path d="M8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3m14-8h3m-3 4h3m-3 4h3"/></>,
 close: <path d="m6 6 12 12M18 6 6 18"/>,
 grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
 menu:<path d="M3 6h18M3 12h18M3 18h18"/>
}
export function Icon({ name, size = 18 }) {
 return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}
export function Brand() {
 return <a className="brand" href="/" aria-label="Build by Task home">
   <svg className="brand-mark" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
    <rect width="40" height="40" rx="9" fill="#102a32"/>
    <g fill="none" stroke="#f4d4a5" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
     <path d="M13 4v4m7-4v4m7-4v4M13 32v4m7-4v4m7-4v4M4 13h4m-4 7h4m-4 7h4m24-14h4m-4 7h4m-4 7h4"/>
     <rect x="8" y="8" width="24" height="24" rx="4" fill="#102a32"/>
     <path stroke="#ffffff" strokeWidth="3.5" d="m14 20 4 4 8-8"/>
    </g>
   </svg>
   <span>Build <span>by</span> Task</span>
 </a>
}


const outlines = {
  Laptop:'M4 16V5h16v11M4 16h16l2 3H2z',
  GPU:'M2 6h20v12H2z M5 18v2h10v-2 M11 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0 M19 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  RAM:'M2 7h20v9H2z M6 10v3m4-3v3m4-3v3m4-3v3M5 16v2m4-2v2m6-2v2m4-2v2',
  SSD:'M2 8h20v8H2z M5 11v2m4-2v2m4-2v2m5-5v8',
  Motherboard:'M3 2h18v20H3z M6 5h7v7H6z M16 5v7m2-7v7M6 16h12M6 19h8',
  PSU:'M2 4h20v16H2z M15 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0 M18 8v3m0 3v2',
  Case:'M5 2h14v20H5z M9 6h6m-6 3h2m3 0h1M9 17h6',
  Monitor:'M2 4h20v13H2z M12 17v4m-5 0h10',
  Cooler:'M3 3h18v18H3z M19 12a7 7 0 1 0-14 0 7 7 0 1 0 14 0 M12 12l-2-5m2 5 5-2m-5 2 2 5m-2-5-5 2'
}
export function PartIcon({type}){
  return <span className="part-icon">{outlines[type]?<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true"><path d={outlines[type]}/></svg>:<Icon name="chip" size={34}/>}</span>
}
