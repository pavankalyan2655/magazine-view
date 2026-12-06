import {ChangeEvent,useEffect,useState} from 'react';
import {Navigate,useLocation} from 'react-router-dom';
import {api,Job,errMsg,getUser,expectArray} from '../api';
import {t} from '../i18n';
import LocationFields from '../components/LocationFields';
import JobCard from '../components/JobCard';

export default function Jobs(){
  const loc=useLocation();
  const params=new URLSearchParams(loc.search);
  const category=params.get('category')||'';
  const [jobs,setJobs]=useState<Job[]>([]);
  const [f,setF]=useState(()=>({q:params.get('q')||'',state:params.get('state')||'',district:params.get('district')||'',workType:params.get('workType')||''}));
  const [loading,setLoading]=useState(false);
  const [err,setErr]=useState('');
  const [note,setNote]=useState('');

  useEffect(()=>{
    setErr('');
    setNote('');
    if(!category||!f.state||!f.district){setJobs([]);setLoading(false);return;}
    setLoading(true);
    api.get('/jobs/search',{params:{...f,category}})
      .then(r=>setJobs(expectArray<Job>(r.data,'job search')))
      .catch(e=>setErr(errMsg(e)))
      .finally(()=>setLoading(false));
  },[category,f]);

  const save=async(j:Job)=>{
    if(!getUser()){setNote('Log in to save jobs.');return;}
    try{const r=await api.post(`/saved/${j.id}`);setNote(r.data.saved?'Saved ✓':'Removed from saved');}
    catch(e){setNote(errMsg(e));}
  };
  const sel="p-2 rounded-xl bg-white/80";
  const set=(k:string)=>(e:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setF({...f,[k]:e.target.value});

  if(!category) return <Navigate to="/magazine" replace/>;
  return <div>
    <h2 className="font-serif text-4xl font-bold">{t('Find Jobs')}</h2>
    <p className="mt-2 text-lg">Category: <b>{category}</b></p>
    <div className="glass p-4 mt-4 flex flex-wrap gap-3">
      <LocationFields className={sel} state={f.state} district={f.district}
        onStateChange={state=>setF({...f,state,district:''})}
        onDistrictChange={district=>setF({...f,district})}/>
      <input className={sel} placeholder="Job title (optional)" value={f.q} onChange={set('q')}/>
      <select className={sel} value={f.workType} onChange={set('workType')}>
        <option value="">All work types</option>
        {['FULL_TIME','PART_TIME','TEMPORARY','CONTRACT','DAILY_WAGE'].map(x=><option key={x}>{x}</option>)}
      </select>
    </div>
    {(!f.state||!f.district)&&<p className="mt-4 opacity-70">Select a state and district to see {category} jobs.</p>}
    {note&&<p className="mt-2 text-sm">{note}</p>}
    {err&&<p className="mt-4 text-red-600">{err}</p>}
    {f.state&&f.district&&(loading
      ?<div className="grid md:grid-cols-3 gap-4 mt-6">{[1,2,3].map(i=><div key={i} className="h-44 rounded-3xl bg-navy/10 animate-pulse"/>)}</div>
      :jobs.length===0
        ?<p className="mt-10 text-center opacity-70">No active {category} jobs match this location. Try another district.</p>
        :<div className="grid md:grid-cols-3 gap-4 mt-6">{jobs.map(j=><JobCard key={j.id} job={j} onSave={()=>save(j)}/>)}</div>)}
  </div>;
}
