import {useEffect,useState} from 'react'; import {Link} from 'react-router-dom'; import {api,errMsg,expectArray} from '../api';
export default function Admin(){
  const [r,setR]=useState<any[]>([]); const [err,setErr]=useState(''); const load=()=>api.get('/admin/reports').then(x=>setR(expectArray<any>(x.data,'admin reports'))).catch(e=>setErr(errMsg(e))); useEffect(()=>{load();},[]);
  const remove=async(x:any)=>{try{await api.put(`/admin/jobs/${x.jobId}/remove`);await api.delete(`/admin/reports/${x.id}`);load();}catch(e){setErr(errMsg(e));}};
  return <div className="glass p-5"><h3 className="font-serif text-2xl">Reported Listings</h3>{err&&<p className="text-red-600">{err}</p>}{r.length===0&&<p className="opacity-60">No reports. All clear.</p>}
    {r.map(x=><div key={x.id} className="border-t mt-3 pt-3"><Link className="underline font-semibold" to={`/jobs/${x.jobId}`}>{x.jobTitle}</Link> <span className="text-xs">({x.jobStatus})</span><p className="text-sm">Reason: {x.reason}</p>
      <button className="btn bg-red-600 text-white py-1 mr-2" onClick={()=>remove(x)}>Remove listing</button><button className="btn glass py-1" onClick={()=>api.delete(`/admin/reports/${x.id}`).then(load)}>Dismiss</button></div>)}</div>;
}
