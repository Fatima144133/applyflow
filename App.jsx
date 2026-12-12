import {useState,useMemo,useEffect} from 'react'
import {LayoutDashboard,Briefcase,Columns3,CalendarClock,BarChart3,Plus,Search,Pencil,Trash2,X,Flame,Sparkles,Check,Bell,Building2,MapPin} from 'lucide-react'

const KEY='applyflow.apps.v1'
const ST=['Applied','Interview','Rejected','Selected']
const iso=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
const today=iso(0)
const fmt=d=>d?new Date(d+'T00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'}):'—'
const seed=()=>[
['Stripe','Frontend Engineer','Interview',0,'Remote','$130k',2,null],
['Notion','Product Engineer','Applied',-1,'New York','$140k',null,3],
['Shopify','React Developer','Interview',-2,'Remote','$120k',5,null],
['Vercel','Software Engineer','Applied',-3,'Remote','$135k',null,-1],
['Spotify','Web Engineer','Rejected',-5,'Stockholm','€85k',null,null],
['Figma','UI Engineer','Selected',-6,'San Francisco','$150k',null,null],
['Linear','Full-Stack Engineer','Applied',-8,'Remote','$125k',null,-3],
['Airbnb','Frontend Developer','Interview',-9,'Remote','$128k',-1,null],
['Canva','Software Engineer','Applied',-12,'Sydney','A$110k',null,1],
['Dropbox','Web Developer','Rejected',-15,'Remote','$115k',null,null],
['Atlassian','Frontend Engineer','Applied',-18,'Remote','$118k',null,null],
['Slack','Junior Developer','Applied',-22,'Remote','$105k',null,null]
].map((r,i)=>({id:'s'+i,company:r[0],role:r[1],status:r[2],date:iso(r[3]),location:r[4],salary:r[5],interview:r[6]==null?'':iso(r[6]),follow:r[7]==null?'':iso(r[7]),done:false,notes:''}))
const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(v))return v}catch{}return seed()}

function Badge({s}){return <span className={'badge b-'+s}>{s}</span>}
function Stat({label,value,sub,icon}){return <div className="card stat"><div className="ico">{icon}</div><div><div className="num">{value}</div><div className="muted">{label}</div>{sub&&<div className="sub">{sub}</div>}</div></div>}

function Donut({counts,total}){
  const C=2*Math.PI*42;let off=0
  return <div className="donut"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" className="track"/>
    {ST.map(s=>{const len=total?counts[s]/total*C:0;const el=<circle key={s} cx="50" cy="50" r="42" className={'seg d-'+s} strokeDasharray={`${len} ${C-len}`} strokeDashoffset={-off}/>;off+=len;return el})}
  </svg><div className="mid"><b>{total}</b><span>total</span></div></div>
}
function Legend({counts}){return <div className="legend">{ST.map(s=><span key={s}><i className={'dot d-'+s}/>{s} <b>{counts[s]}</b></span>)}</div>}
function Bars({data}){const m=Math.max(1,...data.map(d=>d.n));return <div className="bars">{data.map(d=><div key={d.k} className="bar"><div className="col"><div style={{height:(d.n/m*100)+'%'}} title={d.n+' applications'}><em>{d.n||''}</em></div></div><span>{d.k}</span></div>)}</div>}

function Form({app,onSave,onClose}){
  const [f,setF]=useState(app||{company:'',role:'',status:'Applied',date:today,location:'',salary:'',interview:'',follow:'',notes:'',done:false})
  const set=k=>e=>setF({...f,[k]:e.target.value})
  return <div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
    <form className="modal" onSubmit={e=>{e.preventDefault();onSave({...f,id:f.id||'a'+Date.now()})}}>
      <header><h2>{app?'Edit application':'Add application'}</h2><button type="button" className="icon" aria-label="Close" onClick={onClose}><X size={18}/></button></header>
      <div className="grid2">
        <label>Company<input required autoFocus value={f.company} onChange={set('company')} placeholder="e.g. Stripe"/></label>
        <label>Role<input required value={f.role} onChange={set('role')} placeholder="e.g. Frontend Engineer"/></label>
        <label>Status<select value={f.status} onChange={set('status')}>{ST.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Date applied<input type="date" required value={f.date} onChange={set('date')}/></label>
        <label>Location<input value={f.location} onChange={set('location')} placeholder="Remote"/></label>
        <label>Salary<input value={f.salary} onChange={set('salary')} placeholder="$120k"/></label>
        <label>Interview date<input type="date" value={f.interview} onChange={set('interview')}/></label>
        <label>Follow-up reminder<input type="date" value={f.follow} onChange={e=>setF({...f,follow:e.target.value,done:false})}/></label>
      </div>
      <label>Notes<textarea rows="3" value={f.notes} onChange={set('notes')} placeholder="Recruiter name, prep notes, links…"/></label>
      <footer><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn">{app?'Save changes':'Add application'}</button></footer>
    </form></div>
}

function Row({a,onEdit,onDel,onStatus}){
  return <div className="row">
    <div className="logo">{a.company[0]}</div>
    <div className="grow"><b>{a.company}</b><div className="muted">{a.role}</div></div>
    <div className="hide-sm muted"><MapPin size={13}/> {a.location||'—'}</div>
    <div className="hide-sm muted">{fmt(a.date)}</div>
    <select className={'pill b-'+a.status} value={a.status} onChange={e=>onStatus(a.id,e.target.value)} aria-label="Change status">{ST.map(s=><option key={s}>{s}</option>)}</select>
    <button className="icon" aria-label={'Edit '+a.company} onClick={()=>onEdit(a)}><Pencil size={16}/></button>
    <button className="icon danger" aria-label={'Delete '+a.company} onClick={()=>onDel(a)}><Trash2 size={16}/></button>
  </div>
}

function Board({apps,onEdit,onStatus}){
  const [over,setOver]=useState(null)
  return <div className="board">{ST.map(s=><div key={s} className={'lane'+(over===s?' over':'')} onDragOver={e=>{e.preventDefault();setOver(s)}} onDragLeave={()=>setOver(null)} onDrop={e=>{const id=e.dataTransfer.getData('id');setOver(null);id&&onStatus(id,s)}}>
    <h3><i className={'dot d-'+s}/>{s}<span>{apps.filter(a=>a.status===s).length}</span></h3>
    {apps.filter(a=>a.status===s).map(a=><div key={a.id} className="kcard" draggable onDragStart={e=>e.dataTransfer.setData('id',a.id)} onClick={()=>onEdit(a)}>
      <b>{a.company}</b><div className="muted">{a.role}</div><div className="kmeta"><span>{fmt(a.date)}</span>{a.salary&&<span>{a.salary}</span>}</div>
      <select value={a.status} onClick={e=>e.stopPropagation()} onChange={e=>onStatus(a.id,e.target.value)} aria-label="Move to">{ST.map(x=><option key={x}>{x}</option>)}</select></div>)}
  </div>)}</div>
}

export default function App(){
  const [apps,setApps]=useState(load)
  const [view,setView]=useState('dashboard')
  const [q,setQ]=useState('');const [flt,setFlt]=useState('All')
  const [modal,setModal]=useState(null)
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(apps))}catch{}},[apps])

  const counts=useMemo(()=>Object.fromEntries(ST.map(s=>[s,apps.filter(a=>a.status===s).length])),[apps])
  const total=apps.length
  const filtered=useMemo(()=>apps.filter(a=>(flt==='All'||a.status===flt)&&(a.company+' '+a.role+' '+a.location).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date)),[apps,q,flt])
  const streak=useMemo(()=>{const days=new Set(apps.map(a=>a.date));let n=0,i=days.has(today)?0:-1;while(days.has(iso(i))){n++;i--}return n},[apps])
  const week=useMemo(()=>Array.from({length:7},(_,i)=>{const d=iso(i-6);return{k:new Date(d+'T00:00').toLocaleDateString(undefined,{weekday:'short'}),n:apps.filter(a=>a.date===d).length}}),[apps])
  const monthly=useMemo(()=>Array.from({length:4},(_,i)=>{const lo=iso(-(i+1)*7+1),hi=iso(-i*7);return{k:i?`${i+1}w ago`:'This wk',n:apps.filter(a=>a.date>=lo&&a.date<=hi).length}}).reverse(),[apps])
  const interviews=apps.filter(a=>a.interview).sort((a,b)=>a.interview.localeCompare(b.interview))
  const reminders=apps.filter(a=>a.follow&&!a.done).sort((a,b)=>a.follow.localeCompare(b.follow))
  const overdue=reminders.filter(r=>r.follow<today).length
  const rate=total?Math.round((counts.Interview+counts.Selected)/total*100):0
  const offerRate=total?Math.round(counts.Selected/total*100):0
  const stale=apps.filter(a=>a.status==='Applied'&&a.date<iso(-14)).length
  const insights=[
    streak>=3?`You're on a ${streak}-day streak. Keep it going with one application today.`:'Apply to one role today to start a new streak.',
    rate>=30?`Your ${rate}% interview rate is strong. Your applications are well targeted.`:`Only ${rate}% of applications reach interview. Tailor your resume to each role.`,
    overdue?`${overdue} follow-up${overdue>1?'s are':' is'} overdue. A short email today can revive them.`:'All follow-ups are up to date.',
    stale?`${stale} application${stale>1?'s have':' has'} had no response for over 2 weeks. Consider following up or moving on.`:'No stale applications. Nice pace.',
  ]
  const save=a=>{setApps(p=>p.some(x=>x.id===a.id)?p.map(x=>x.id===a.id?a:x):[a,...p]);setModal(null)}
  const del=a=>{if(confirm(`Delete ${a.role} at ${a.company}?`))setApps(p=>p.filter(x=>x.id!==a.id))}
  const status=(id,s)=>setApps(p=>p.map(x=>x.id===id?{...x,status:s}:x))
  const done=id=>setApps(p=>p.map(x=>x.id===id?{...x,done:true}:x))
  const nav=[['dashboard','Dashboard',LayoutDashboard],['apps','Applications',Briefcase],['board','Board',Columns3],['interviews','Interviews',CalendarClock],['analytics','Analytics',BarChart3]]
  const Toolbar=<div className="toolbar"><div className="search"><Search size={16}/><input placeholder="Search company, role, location" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search"/></div>
    <div className="chips">{['All',...ST].map(s=><button key={s} className={'chip'+(flt===s?' on':'')} onClick={()=>setFlt(s)}>{s}</button>)}</div></div>
  const Empty=<div className="empty"><Briefcase size={28}/><b>No applications found</b><span>Adjust your search or add a new application.</span><button className="btn" onClick={()=>setModal({})}>Add application</button></div>
  const Reminders=<div className="list">{reminders.length?reminders.map(r=><div key={r.id} className="rem"><Bell size={16} className={r.follow<today?'late':''}/><div className="grow"><b>{r.company}</b> <span className="muted">· {r.role}</span><div className={'muted'+(r.follow<today?' late':'')}>{r.follow<today?'Overdue since ':'Due '}{fmt(r.follow)}</div></div><button className="btn sm" onClick={()=>done(r.id)}><Check size={14}/>Done</button></div>):<p className="muted">No pending follow-ups.</p>}</div>

  return <div className="app">
    <aside><div className="brand"><span className="mark"><Sparkles size={18}/></span>ApplyFlow</div>
      <nav>{nav.map(([k,l,I])=><button key={k} className={view===k?'on':''} onClick={()=>setView(k)}><I size={19}/><span>{l}</span></button>)}</nav>
      <div className="streakbox"><Flame size={20}/><div><b>{streak} day{streak!==1&&'s'}</b><span>search streak</span></div></div></aside>
    <main>
      <header className="top"><h1>{nav.find(n=>n[0]===view)[1]}</h1>
        <button className="btn" onClick={()=>setModal({})}><Plus size={17}/>Add application</button></header>

      {view==='dashboard'&&<>
        <div className="stats"><Stat label="Total applications" value={total} icon={<Briefcase size={20}/>} sub={`${week.reduce((s,d)=>s+d.n,0)} in the last 7 days`}/>
          <Stat label="Interviews" value={counts.Interview} icon={<CalendarClock size={20}/>} sub={`${rate}% interview rate`}/>
          <Stat label="Selected" value={counts.Selected} icon={<Check size={20}/>} sub={`${offerRate}% offer rate`}/>
          <Stat label="Day streak" value={streak} icon={<Flame size={20}/>} sub={overdue?`${overdue} overdue follow-ups`:'On track'}/></div>
        <div className="cols">
          <section className="card"><h2>Applications this week</h2><Bars data={week}/></section>
          <section className="card"><h2>Status mix</h2><div className="dwrap"><Donut counts={counts} total={total}/><Legend counts={counts}/></div></section>
          <section className="card"><h2>Smart insights</h2><ul className="insights">{insights.map((t,i)=><li key={i}><Sparkles size={15}/>{t}</li>)}</ul></section>
          <section className="card"><h2>Follow-up reminders</h2>{Reminders}</section>
          <section className="card wide"><h2>Recent activity</h2><div className="list">{[...apps].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(a=><div key={a.id} className="act"><div className="logo">{a.company[0]}</div><div className="grow">Applied to <b>{a.company}</b> <span className="muted">· {a.role}</span></div><span className="muted">{fmt(a.date)}</span><Badge s={a.status}/></div>)}</div></section>
        </div></>}

      {view==='apps'&&<>{Toolbar}<div className="card list">{filtered.length?filtered.map(a=><Row key={a.id} a={a} onEdit={setModal} onDel={del} onStatus={status}/>):Empty}</div></>}
      {view==='board'&&<>{Toolbar}<Board apps={filtered} onEdit={setModal} onStatus={status}/></>}

      {view==='interviews'&&<div className="cols two">
        <section className="card"><h2>Interview tracker</h2><div className="list">{interviews.length?interviews.map(a=><div key={a.id} className="act"><div className="date"><b>{new Date(a.interview+'T00:00').getDate()}</b><span>{new Date(a.interview+'T00:00').toLocaleDateString(undefined,{month:'short'})}</span></div><div className="grow"><b>{a.company}</b><div className="muted">{a.role}</div></div><span className={'tag '+(a.interview<today?'past':a.interview===today?'now':'')}>{a.interview<today?'Past':a.interview===today?'Today':'Upcoming'}</span><button className="icon" aria-label="Edit" onClick={()=>setModal(a)}><Pencil size={16}/></button></div>):<p className="muted">No interviews scheduled. Edit an application to add a date.</p>}</div></section>
        <section className="card"><h2>Follow-up reminders</h2>{Reminders}</section></div>}

      {view==='analytics'&&<>
        <div className="stats"><Stat label="Interview rate" value={rate+'%'} icon={<CalendarClock size={20}/>}/><Stat label="Offer rate" value={offerRate+'%'} icon={<Check size={20}/>}/><Stat label="Rejections" value={counts.Rejected} icon={<X size={20}/>}/><Stat label="Pending" value={counts.Applied} icon={<Briefcase size={20}/>}/></div>
        <div className="cols two">
          <section className="card"><h2>Pipeline progress</h2>{ST.map(s=><div key={s} className="prog"><div><span>{s}</span><b>{counts[s]}</b></div><div className="pbar"><i className={'d-'+s+' fill'} style={{width:(total?counts[s]/total*100:0)+'%'}}/></div></div>)}</section>
          <section className="card"><h2>Weekly volume</h2><Bars data={monthly}/></section>
          <section className="card"><h2>Status mix</h2><div className="dwrap"><Donut counts={counts} total={total}/><Legend counts={counts}/></div></section>
          <section className="card"><h2>Smart insights</h2><ul className="insights">{insights.map((t,i)=><li key={i}><Sparkles size={15}/>{t}</li>)}</ul></section></div></>}
    </main>
    {modal&&<Form key={modal.id||'new'} app={modal.id?modal:null} onSave={save} onClose={()=>setModal(null)}/>}
  </div>
}
