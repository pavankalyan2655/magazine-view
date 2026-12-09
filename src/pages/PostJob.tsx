import {useEffect,useState} from 'react'; import {Link,useNavigate,useParams} from 'react-router-dom'; import {api,errMsg,Job,daysLeft,expectArray} from '../api'; import {t} from '../i18n'; import LocationFields from '../components/LocationFields';
const findOpenJob=(jobs:Job[])=>jobs.find(job=>job.status==='OPEN'&&(!job.expiresAt||daysLeft(job)>0))||null;
export default function PostJob(){
  const nav=useNavigate(); const {id}=useParams(); const [cats,setC]=useState<string[]>([]); const [err,setErr]=useState(''); const [busy,setBusy]=useState(false);
  const [f,setF]=useState<any>({title:'',category:'',state:'',district:'',description:'',businessName:'',salaryMin:'',salaryMax:'',paymentType:'DAILY',workType:'FULL_TIME',vacancies:1,contactPhone:'',contactVisibility:'ON_REQUEST',skills:''});
  const [pos,setPos]=useState<any>(null); const [activeJob,setActiveJob]=useState<Job|null>(null); const [checkingLimit,setCheckingLimit]=useState(!id); const [limitErr,setLimitErr]=useState(''); const [limitCheckAttempt,setLimitCheckAttempt]=useState(0);
  useEffect(()=>{let cancelled=false;
    api.get('/categories').then(r=>{if(!cancelled)setC(expectArray<string>(r.data,'categories'));}).catch(e=>{if(!cancelled)setErr(errMsg(e));});
    if(id) api.get(`/jobs/${id}`).then(r=>{if(!cancelled)setF({...r.data,skills:(r.data.skills||[]).join(', '),salaryMin:r.data.salaryMin??'',salaryMax:r.data.salaryMax??'',contactPhone:''});}).catch(e=>{if(!cancelled)setErr(errMsg(e));});
    else {setCheckingLimit(true);setLimitErr('');api.get('/jobs/mine').then(r=>{if(!cancelled)setActiveJob(findOpenJob(expectArray<Job>(r.data,'your job postings')));}).catch(e=>{if(!cancelled)setLimitErr(errMsg(e));}).finally(()=>{if(!cancelled)setCheckingLimit(false);});}
    return ()=>{cancelled=true;};
  },[id,limitCheckAttempt]);
  const set=(k:string)=>(e:any)=>setF({...f,[k]:e.target.value});
  const gps=()=>navigator.geolocation?.getCurrentPosition(p=>setPos({lat:p.coords.latitude,lng:p.coords.longitude}),()=>setErr('Location denied – the job will still be listed by district.'));
  const submit=async(e:any)=>{e.preventDefault();setBusy(true);setErr('');
    try{if(!id){const mine=await api.get('/jobs/mine');const openJob=findOpenJob(expectArray<Job>(mine.data,'your job postings'));if(openJob){setActiveJob(openJob);setErr('You already have an open job posting. Close it before posting another.');return;}}
      const body={...f,salaryMin:f.salaryMin!==''?+f.salaryMin:null,salaryMax:f.salaryMax!==''?+f.salaryMax:null,vacancies:+f.vacancies,skills:f.skills?String(f.skills).split(',').map((s:string)=>s.trim()).filter(Boolean):[]};
      const r=id?await api.put(`/jobs/${id}`,body):await api.post('/jobs',body,{params:pos||{}}); nav(`/jobs/${r.data.id}`);}catch(x){setErr(errMsg(x));}finally{setBusy(false);} };
  const inp="w-full p-3 rounded-xl bg-white/70 border outline-none focus:border-ember";
  if(!id&&checkingLimit)return <div className="glass p-6" role="status">Checking your current open job posting…</div>;
  if(!id&&limitErr)return <div className="glass p-6 space-y-3"><h2 className="font-serif text-2xl font-bold">Can’t check your postings</h2><p role="alert" className="text-red-600 text-sm">{limitErr}</p><button className="btn bg-navy text-white" onClick={()=>setLimitCheckAttempt(attempt=>attempt+1)}>Try again</button></div>;
  if(!id&&activeJob)return <div className="glass p-6 space-y-3"><h2 className="font-serif text-3xl font-bold">You already have an open job</h2><p>Each account can have one open job posting at a time. You can include multiple open positions in that posting.</p><p className="font-semibold">{activeJob.title} · {activeJob.vacancies} open positions</p><div className="flex flex-wrap gap-3"><Link className="btn bg-ember text-white" to={`/jobs/${activeJob.id}`}>View your job</Link><Link className="btn glass" to="/dashboard">Go to dashboard to close it</Link></div></div>;
  return <div className="grid gap-6 md:grid-cols-5"><form onSubmit={submit} className="glass p-4 sm:p-6 md:col-span-3 space-y-3"><h2 className="font-serif text-2xl font-bold sm:text-3xl">{id?'Edit Requirement':t('Publish Your Requirement')}</h2>
    <input required className={inp} placeholder="Job title" value={f.title} onChange={set('title')}/><input className={inp} placeholder="Business / employer name (optional)" value={f.businessName||''} onChange={set('businessName')}/>
    <select required className={inp} value={f.category} onChange={set('category')}><option value="">Category</option>{cats.map(c=><option key={c}>{c}</option>)}</select>
    <div className="grid grid-cols-2 gap-3"><LocationFields required className={inp} state={f.state||''} district={f.district||''} onStateChange={state=>setF({...f,state,district:''})} onDistrictChange={district=>setF({...f,district})}/></div>
    <textarea className={inp} rows={4} placeholder="Description" value={f.description||''} onChange={set('description')}/><input className={inp} placeholder="Skills (comma separated)" value={f.skills} onChange={set('skills')}/>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><input className={inp} type="number" placeholder="Min ₹" value={f.salaryMin} onChange={set('salaryMin')}/><input className={inp} type="number" placeholder="Max ₹" value={f.salaryMax} onChange={set('salaryMax')}/>
      <select className={inp} value={f.paymentType} onChange={set('paymentType')}>{['DAILY','WEEKLY','MONTHLY','HOURLY'].map(x=><option key={x}>{x}</option>)}</select></div>
    <div className="grid grid-cols-2 gap-3"><label className="text-sm space-y-1">Open positions<input className={inp} type="number" min={1} step={1} required aria-label="Number of open positions" value={f.vacancies} onChange={set('vacancies')}/><span className="block text-xs opacity-70">Set how many people you’re hiring for this one job.</span></label><select aria-label="Work type" className={inp} value={f.workType} onChange={set('workType')}>{['FULL_TIME','PART_TIME','TEMPORARY','CONTRACT','DAILY_WAGE'].map(x=><option key={x}>{x}</option>)}</select></div>
    <input className={inp} placeholder={id?'New contact number (leave blank to keep)':'Contact number (hidden until revealed)'} value={f.contactPhone} onChange={set('contactPhone')}/>
    <select className={inp} value={f.contactVisibility} onChange={set('contactVisibility')}><option value="ON_REQUEST">Reveal on request</option><option value="PRIVATE">Keep private</option></select>
    {!id&&<button type="button" onClick={gps} className="btn glass w-full">{pos?'Location captured ✓':'Use my GPS location'}</button>}
    {err&&<p className="text-red-600 text-sm">{err}</p>}<button disabled={busy} className="btn bg-ember text-white w-full">{busy?'Saving…':id?'Save changes':'Publish (valid 30 days)'}</button></form>
    <aside className="md:col-span-2"><p className="text-sm opacity-70 mb-2">Live preview</p><div className="rounded-3xl overflow-hidden bg-white shadow-lg sticky top-24">
      <div className="h-32 bg-gradient-to-br from-navy to-emerald p-3 text-white text-[10px] tracking-widest">{(f.category||'CATEGORY').toUpperCase()}</div>
      <div className="p-4"><h4 className="font-serif text-xl font-semibold">{f.title||'Your job title'}</h4><p className="text-sm opacity-70">{[f.district,f.state].filter(Boolean).join(', ')||'District, state'}</p>{f.salaryMin!==''&&<p className="text-ember font-semibold">₹{f.salaryMin}{f.salaryMax?`–${f.salaryMax}`:''}</p>}<p className="text-xs mt-1">{f.vacancies} vacancies · 30 days</p></div></div></aside></div>;
}
