// Local category illustrations. A catalog photo takes precedence when available.
function Fan({x,y,r}) {
  return <g transform={`translate(${x} ${y}) scale(${r/24})`}>
    <circle r="24" fill="#20272c" stroke="#889599"/>
    {Array.from({length:9},(_,i)=><path key={i} transform={'rotate('+i*40+')'} d="M0 0Q-13-10-5-21L6-20Q-2-14 4-2" fill="#62747a"/>)}
    <circle r="6" fill="#d78961" stroke="#161e23" strokeWidth="2"/>
  </g>
}
function Pins({count,x,y,step=5,height=5}){
  return Array.from({length:count},(_,i)=><rect key={i} x={x+i*step} y={y} width="3" height={height} fill="#d6a14a"/>)
}
function Device({type}){
  const dark='#263338',steel='#51636a',light='#cbd2d2',copper='#dc7950'
  switch(type){
    case 'CPU':return <g transform="rotate(-12 90 60)">
      <rect x="49" y="21" width="82" height="82" rx="5" fill={dark}/>
      <rect x="49" y="17" width="82" height="82" rx="4" fill="#226556"/>
      <Pins count={14} x={56} y={20}/><Pins count={14} x={56} y={91}/>
      <path d="M59 30H121V86H59Z" fill={steel}/>
      <path d="M59 27H121V83H59Z" fill="#dde1df"/><path d="M59 27H121L59 83Z" fill="#f5f5ee"/>
      <path d="M64 33h8l-8 8z" fill={copper}/><path d="M75 53h30m-30 6h18" stroke="#98a2a1" strokeWidth="3"/>
    </g>
    case 'GPU':return <g transform="rotate(-9 90 60)">
      <Pins count={17} x={45} y={89} height={8}/>
      <path fill={steel} d="M17 25h131l13 9H29v66H17z"/>
      <path fill={dark} d="M25 33h136v50l-8 8H25z"/><path d="M25 33h23l-23 22m136 13v14l-9 9h-14" fill={copper}/>
      <Fan x={64} y={62} r={26}/><Fan x={122} y={62} r={26}/>
    </g>
    case 'RAM':case 'SSD':return <g transform="rotate(-12 90 60)">
      {[...(type==='RAM'?[-20,14]:[0])].map(y=><g key={y} transform={'translate(0 '+y+')'}>
        <rect x="22" y="42" width="136" height="37" rx="3" fill={steel}/>
        <Pins count={25} x={28} y={77}/>
        {[32,56,80,104,128].map(x=><rect key={x} x={x} y="49" width="19" height="23" fill={dark}/>)}
        <path d="M22 44H80l8 6h70" fill="none" stroke={copper} strokeWidth="4"/>
      </g>)}
    </g>
    case 'Motherboard':return <g transform="rotate(-9 90 60)">
      <rect x="49" y="13" width="82" height="95" rx="3" fill={dark}/>
      <path d="M54 20h13v42H54zm16 0h32v8H70z" fill={steel}/><rect x="74" y="34" width="25" height="25" fill={light}/>
      <path d="M108 20v42m6-42v42m6-42v42M56 70h63m-63 12h46m-46 12h46" stroke={copper} strokeWidth="3"/><Fan x={117} y={89} r={11}/>
    </g>
    case 'Case':case 'PSU':case 'Cooler':return <g transform={type==='Case'?'translate(0 0)':'translate(-11 18) scale(1.13 .79)'}>
      <path d="M42 20l59-9 37 11-58 11z" fill="#869499"/><path d="M42 20l38 13v79L42 98z" fill={steel}/>
      <path d="M80 33l58-11v78l-58 12z" fill={dark}/>
      <path d="M51 31v59m7-56v59m7-56v59" stroke={copper} strokeWidth="3"/>
      {type==='Case'?<><Fan x={109} y={49} r={17}/><Fan x={109} y={86} r={17}/></>:<Fan x={109} y={67} r={27}/>}
    </g>
    case 'Monitor':return <><path d="M86 85v15H67v4h46v-4H94V85" fill={steel}/><rect x="22" y="16" width="136" height="73" rx="4" fill={dark}/><path d="M27 21h126v60H27z" fill={light}/><path d="M27 81l58-45 68 45" fill={copper}/><path d="M76 81l45-41 32 29v12" fill={steel}/></>
    case 'Peripherals':return <><rect x="14" y="38" width="119" height="48" rx="6" fill={dark}/>{[44,54,64,74].map(y=><path key={y} d={'M20 '+y+'h107'} stroke={light} strokeDasharray="7 3" strokeWidth="6"/>)}<rect x="142" y="43" width="24" height="38" rx="12" fill={steel}/><path d="M154 46v10" stroke={copper} strokeWidth="3"/></>
    case 'Tools':return <g transform="rotate(-35 90 60)"><rect x="28" y="56" width="90" height="8" fill={steel}/><rect x="90" y="44" width="64" height="32" rx="12" fill={copper}/></g>
    default:return <><rect x="58" y="14" width="64" height="94" rx="10" fill={dark}/><circle cx="108" cy="93" r="3" fill={copper}/></>
  }
}
export default function ProductArt({part}){
  const photo=!part.image.startsWith('/images/placeholders/')
  const generated=part.imageKind==='generated-category'
  return <div className="product-art" data-photo={photo||undefined} data-generated={generated||undefined} data-type={part.type}>
    {photo?<img src={part.image} alt={part.photo?.label||(generated?part.type+' illustrative render':part.name)} loading="lazy" decoding="async"/>:
      <svg viewBox="0 0 180 120" aria-hidden="true"><Device type={part.type}/></svg>}
    {generated?<small>Illustrative render</small>:!photo&&<small>Illustration</small>}
  </div>
}
