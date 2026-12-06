import {useEffect,useState} from 'react'; import Admin from './Admin'; import {Navigate,Link} from 'react-router-dom'; import {api,Job,daysLeft,errMsg,getUser,expectArray} from '../api';
import LocationFields from '../components/LocationFields';
const fld="p-2 rounded-xl bg-white/70 border w-full";
function Notes(){const [n,setN]=useState<any[]>([]);const [err,setErr]=useState('');useEffect(()=>{api.get('/notifications').then(r=>setN(expectArray<any>(r.data,'notifications'))).catch(e=>setErr(errMsg(e)));},[]);
  return <div className="glass p-4"><h3 className="font-semibold">Notifications</h3>{err?<p role="alert" className="text-sm text-red-700">{err}</p>:n.length?n.slice(0,6).map(x=><p key={x.id} className="text-sm mt-1">• {x.message}</p>):<p className="text-sm opacity-60">Nothing yet.</p>}</div>;}
function MemberProfile(){
  const [p,setP]=useState<any>({skills:[],availability:'AVAILABLE',shareContact:false,state:'',district:''}); const [cats,setC]=useState<string[]>([]); const [pos,setPos]=useState<any>(null); const [msg,setMsg]=useState('');
  const [saved,setSv]=useState<Job[]>([]); useEffect(()=>{api.get('/saved').then(r=>setSv(expectArray<Job>(r.data,'saved jobs'))).catch(e=>setMsg(errMsg(e)));api.get('/profile').then(r=>r.data&&setP(r.data)).catch(e=>setMsg(errMsg(e)));api.get('/categories').then(r=>setC(expectArray<string>(r.data,'categories'))).catch(e=>setMsg(errMsg(e)));},[]);
  const set=(k:string)=>(e:any)=>setP({...p,[k]:e.target.value});
  const pct=Math.round([p.district,p.category,p.experience,p.expectedSalary,p.bio,p.skills?.length,p.location||pos].filter(Boolean).length/7*100);
  const save=async()=>{try{await api.put('/profile',p,{params:pos||{}});setMsg('Profile saved ✓');}catch(e){setMsg(errMsg(e));}};
  return <><div className="glass p-5 space-y-2"><h3 className="font-serif text-2xl">My Profile <span className="text-ember text-base">{pct}% complete</span></h3>
    <div className="h-2 rounded bg-navy/10"><div className="h-2 rounded bg-emerald" style={{width:pct+'%'}}/></div>
    <div className="grid md:grid-cols-2 gap-2"><LocationFields className={fld} state={p.state||''} district={p.district||''} onStateChange={state=>setP({...p,state,district:''})} onDistrictChange={district=>setP({...p,district})}/>
      <select className={fld} value={p.category||''} onChange={set('category')}><option value="">Job category</option>{cats.map(d=><option key={d}>{d}</option>)}</select>
      <input className={fld} placeholder="Skills (comma separated)" value={(p.skills||[]).join(',')} onChange={e=>setP({...p,skills:e.target.value.split(',')})}/>
      <input className={fld} placeholder="Experience (e.g. 2 years)" value={p.experience||''} onChange={set('experience')}/>
      <input className={fld} type="number" placeholder="Expected salary ₹" value={p.expectedSalary||''} onChange={set('expectedSalary')}/>
      <select className={fld} value={p.availability} onChange={set('availability')}><option value="AVAILABLE">Available</option><option value="UNAVAILABLE">Not available</option></select></div>
    <textarea className={fld} rows={2} placeholder="Short bio" value={p.bio||''} onChange={set('bio')}/>
    <label className="text-sm flex gap-2"><input type="checkbox" checked={p.shareContact} onChange={e=>setP({...p,shareContact:e.target.checked})}/>Let employers see my phone number</label>
    <div className="flex gap-2"><button className="btn glass" onClick={()=>navigator.geolocation?.getCurrentPosition(x=>setPos({lat:x.coords.latitude,lng:x.coords.longitude}),()=>setMsg('Location denied – district is enough.'))}>{pos?'GPS captured ✓':'Use GPS'}</button><button className="btn bg-navy text-white" onClick={save}>Save profile</button></div>{msg&&<p className="text-sm">{msg}</p>}</div>
    <div className="glass p-5"><h3 className="font-serif text-2xl">Saved Jobs</h3>{saved.length?saved.map(s=><p key={s.id} className="mt-1"><Link className="underline" to={`/jobs/${s.id}`}>{s.title}</Link> — {s.district}</p>):<p className="opacity-60">Nothing saved.</p>}</div>
    </>;
}
function Provider(){
  const [jobs,setJ]=useState<Job[]>([]); const [comments,setComments]=useState<Record<string,any[]>>({}); const [expanded,setExpanded]=useState<Record<string,boolean>>({}); const [loadingComments,setLoadingComments]=useState<Record<string,boolean>>({}); const [err,setErr]=useState('');
  const load=()=>api.get('/jobs/mine').then(r=>setJ(expectArray<Job>(r.data,'your job postings'))).catch(e=>setErr(errMsg(e))); useEffect(()=>{load();},[]);
  const status=(id:string,s:string)=>api.put(`/jobs/${id}/status`,{status:s}).then(load).catch(e=>setErr(errMsg(e)));
  const show=async(id:string)=>{const next=!expanded[id];setExpanded(value=>({...value,[id]:next}));if(next){setLoadingComments(value=>({...value,[id]:true}));try{const r=await api.get(`/jobs/${id}/comments`);setComments(value=>({...value,[id]:expectArray<any>(r.data,'job interests')}));}catch(e){setErr(errMsg(e));}finally{setLoadingComments(value=>({...value,[id]:false}));}}};
  return <div className="glass p-5"><h3 className="font-serif text-2xl">My Published Jobs</h3>{err&&<p role="alert" className="text-red-700">{err}</p>}{jobs.length===0&&<p className="opacity-60">You haven't posted anything yet.</p>}
    {jobs.map(j=><div key={j.id} className="border-t mt-3 pt-3"><b>{j.title}</b> <span className="text-sm">({j.status}{j.status==='OPEN'?`, ${daysLeft(j)}d left`:''})</span>
      <div className="flex gap-2 mt-1 flex-wrap"><button className="btn glass py-1" onClick={()=>show(j.id)}>{expanded[j.id]?'Hide interests':'View interests'}</button><Link to={`/post/${j.id}`} className="btn glass py-1">Edit</Link>{j.status==='OPEN'&&<><button className="btn bg-emerald text-white py-1" onClick={()=>status(j.id,'FILLED')}>Mark filled</button><button className="btn bg-navy text-white py-1" onClick={()=>status(j.id,'CLOSED')}>Close</button></>}</div>
      {expanded[j.id]&&<div className="mt-3 rounded-2xl bg-white/70 p-3"><p className="text-xs opacity-70 mb-2">Only you can see these messages and contact numbers.</p>{loadingComments[j.id]?<p className="text-sm opacity-60">Loading messages…</p>:comments[j.id]?.length===0?<p className="text-sm opacity-60">No interests yet.</p>:comments[j.id]?.map(c=><article key={c.id} className="border-t py-2"><p className="font-semibold">{c.senderName} · {new Date(c.createdAt).toLocaleString()}</p><p className="text-sm whitespace-pre-wrap">{c.message}</p><a className="text-sm text-ember underline" href={`tel:${c.contactPhone}`}>{c.contactPhone}</a></article>)}</div>}</div>)}</div>;
}
export default function Dashboard(){ const u=getUser(); if(!u) return <Navigate to="/login"/>;
  return <div className="space-y-5"><h2 className="font-serif text-4xl font-bold">Hello, {u.name}</h2><Notes/>{u.role==='ADMIN'?<Admin/>:<><MemberProfile/><Provider/></>}</div>; }
