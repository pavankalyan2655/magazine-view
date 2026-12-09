import {useEffect,useState} from 'react'; import {Navigate} from 'react-router-dom'; import {api,errMsg,getUser,expectArray} from '../api'; import LocationFields from '../components/LocationFields';
export default function Workers(){
  const [list,setL]=useState<any[]>([]); const [cats,setC]=useState<string[]>([]); const [state,setState]=useState(''); const [district,setDist]=useState(''); const [category,setCat]=useState(''); const [km,setKm]=useState(25);
  const [pos,setPos]=useState<any>(null); const [phones,setPh]=useState<Record<string,string>>({}); const [err,setErr]=useState(''); const [loading,setLoading]=useState(true);
  useEffect(()=>{api.get('/categories').then(r=>setC(expectArray<string>(r.data,'categories'))).catch(e=>setErr(errMsg(e)));},[]);
  useEffect(()=>{setLoading(true);api.get('/seekers/search',{params:{category:category||undefined,state:state||undefined,district:district||undefined,...(pos||{}),km}}).then(r=>setL(expectArray<any>(r.data,'worker search'))).catch(e=>setErr(errMsg(e))).finally(()=>setLoading(false));},[category,state,district,pos,km]);
  if(!getUser()) return <Navigate to="/login"/>;
  const contact=async(id:string)=>{try{setPh({...phones,[id]:(await api.get(`/seekers/${id}/contact`)).data.phone});}catch(e){setErr(errMsg(e));}};
  return <div><h2 className="font-serif text-4xl font-bold">Find Workers</h2>
    <div className="glass p-4 mt-4 flex flex-col sm:flex-row flex-wrap gap-3"><select className="w-full sm:w-auto p-2 rounded-xl" value={category} onChange={e=>setCat(e.target.value)}><option value="">All categories</option>{cats.map(c=><option key={c}>{c}</option>)}</select>
      <LocationFields className="w-full sm:w-auto p-2 rounded-xl" state={state} district={district} onStateChange={value=>{setState(value);setDist('');}} onDistrictChange={setDist}/>
      <select className="p-2 rounded-xl" value={km} onChange={e=>setKm(+e.target.value)}>{[5,10,25,50].map(k=><option key={k} value={k}>{k} km</option>)}</select>
      <button className="btn bg-emerald text-white py-2" onClick={()=>navigator.geolocation?.getCurrentPosition(p=>setPos({lat:p.coords.latitude,lng:p.coords.longitude}),()=>setErr('Location denied – use district filter.'))}>Near me</button></div>
    {err&&<p className="text-red-600 mt-3">{err}</p>}
    {loading?<div className="h-40 mt-6 rounded-3xl bg-navy/10 animate-pulse"/>:list.length===0?<p className="mt-10 text-center opacity-70">No workers match yet.</p>:
    <div className="grid md:grid-cols-3 gap-4 mt-6">{list.map(w=><div key={w.id} className="bg-white rounded-3xl p-5 shadow-lg"><h3 className="font-serif text-xl font-semibold">{w.name}</h3><p className="text-sm opacity-70">{w.category} · {w.district}, {w.state}</p>
      {w.experience&&<p className="text-sm mt-1">Experience: {w.experience}</p>}{w.expectedSalary&&<p className="text-ember font-semibold">₹{w.expectedSalary} expected</p>}{w.skills?.length?<p className="text-sm mt-1">{w.skills.join(', ')}</p>:null}
      {phones[w.userId]?<a href={`tel:${phones[w.userId]}`} className="btn bg-emerald text-white block text-center mt-3">{phones[w.userId]}</a>:<button className="btn bg-navy text-white w-full mt-3" onClick={()=>contact(w.userId)}>Contact Worker</button>}</div>)}</div>}
  </div>;
}
