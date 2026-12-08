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
    const title=category?`${category} Jobs in India | Work Anywhere India`:'Find Jobs | Work Anywhere India';
    const description=category
      ?`Browse ${category.toLowerCase()} jobs across India. Find local openings or narrow results by state and district.`
      :'Find local jobs across India by category, state and district.';
    document.title=title;
    const meta=document.querySelector('meta[name="description"]');
    const previousDescription=meta?.getAttribute('content');
    meta?.setAttribute('content',description);
    return ()=>{
      document.title='Work Anywhere India | Local Jobs & Hiring';
      if(previousDescription) meta?.setAttribute('content',previousDescription);
    };
  },[category]);

  useEffect(()=>{
    setErr('');
    setNote('');
    if(!category){setJobs([]);setLoading(false);return;}
    setLoading(true);
    const request=f.state&&f.district
      ?api.get('/jobs/search',{params:{...f,category}})
      :api.get('/jobs',{params:{category,size:50}});
    request
      .then(r=>setJobs(expectArray<Job>(r.data?.content??r.data,'job search')))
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
    {(!f.state||!f.district)&&<p className="mt-4 opacity-70">Showing {category} jobs across India. Select a state and district to narrow the results.</p>}
    {note&&<p className="mt-2 text-sm">{note}</p>}
    {err&&<p className="mt-4 text-red-600">{err}</p>}
    {loading
      ?<div className="grid md:grid-cols-3 gap-4 mt-6">{[1,2,3].map(i=><div key={i} className="h-44 rounded-3xl bg-navy/10 animate-pulse"/>)}</div>
      :jobs.length===0
        ?<p className="mt-10 text-center opacity-70">No active {category} jobs found{f.state&&f.district?' in this location':''}. Check back soon or try another district.</p>
        :<div className="grid md:grid-cols-3 gap-4 mt-6">{jobs.map(j=><JobCard key={j.id} job={j} onSave={()=>save(j)}/>)}</div>}
  </div>;
}
