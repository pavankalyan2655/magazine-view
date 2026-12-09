import {useEffect,useState} from 'react'; import {Link,useParams} from 'react-router-dom'; import {motion} from 'framer-motion';
import {api,Job,daysLeft,errMsg,getUser} from '../api';
import {categoryImage} from '../categoryImages';
export default function JobDetail(){
  const {id}=useParams(); const [j,setJ]=useState<Job|null>(null); const [err,setErr]=useState(''); const [phone,setPhone]=useState(''); const [busy,setBusy]=useState(false); const [sending,setSending]=useState(false); const [copied,setCopied]=useState(false); const [msg,setMsg]=useState(''); const [comment,setComment]=useState(''); const [contactPhone,setContactPhone]=useState(()=>getUser()?.mobile||'');
  const sendInterest=async()=>{if(!getUser()){setErr('Please log in to show interest in this job.');return;}setSending(true);setMsg('');setErr('');try{await api.post(`/jobs/${id}/comments`,{message:comment,contactPhone});setMsg('Your interest was sent privately to the job poster.');setComment('');}catch(e){setErr(errMsg(e));}finally{setSending(false);}};
  const report=async()=>{const r=prompt('Why are you reporting this job?');if(r){try{await api.post('/reports',{jobId:id,reason:r});setMsg('Report submitted. Thank you.');}catch(e){setMsg(errMsg(e));}}};
  useEffect(()=>{api.get(`/jobs/${id}`).then(r=>setJ(r.data)).catch(e=>setErr(errMsg(e)));},[id]);
  const reveal=async()=>{ if(!getUser()){setErr('Please log in to view contact details.');return;} setBusy(true);setErr('');
    try{setPhone((await api.get(`/jobs/${id}/contact`)).data.phone);}catch(e){setErr(errMsg(e));}finally{setBusy(false);} };
  if(err&&!j) return <p className="text-red-600">{err}</p>; if(!j) return <div className="h-64 rounded-3xl bg-navy/10 animate-pulse"/>;
  const row=(l:string,v?:string|number|null)=>v?<p><b>{l}:</b> {v}</p>:null;
  const user=getUser(); const isOwner=Boolean(user&&String(user.id)===String(j.providerId));
  const isOpen=j.status?.toUpperCase()==='OPEN';
  return <article className="max-w-3xl mx-auto">
    <div className="relative isolate h-52 sm:h-64 rounded-3xl overflow-hidden bg-navy p-5 sm:p-6 flex flex-col justify-end text-white">
      <img src={categoryImage(j.category,1200)} alt="" className="absolute inset-0 -z-20 w-full h-full object-cover"/>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/35 to-transparent"/>
      <p className="relative tracking-widest text-xs">{j.category.toUpperCase()}</p><h1 className="relative font-serif text-4xl font-extrabold">{j.title}</h1>
    </div>
    <div className="mt-6 space-y-2 text-lg">{row('Employer',j.businessName)}{row('State',j.state)}{row('District',j.district)}
      {j.salaryMin!=null&&<p className="text-2xl text-ember font-semibold">₹{j.salaryMin}{j.salaryMax?`–${j.salaryMax}`:''} / {j.paymentType?.toLowerCase()}</p>}
      {row('Vacancies',j.vacancies)}{row('Work type',j.workType)}{row('Status',j.status)}      {isOpen&&row('Valid for',`${daysLeft(j)} more days`)}
      {j.description&&<p className="mt-4 leading-relaxed">{j.description}</p>}
      {j.skills?.length?<p><b>Skills:</b> {j.skills.join(', ')}</p>:null}
      {user&&isOpen&&!isOwner&&<a href="#show-interest" className="btn mt-4 inline-flex bg-ember text-white">Show Interest</a>}
    </div>
    {user&&isOpen&&!isOwner&&<section id="show-interest" className="glass p-5 mt-6 scroll-mt-24"><h2 className="font-serif text-2xl font-bold">Interested in this job?</h2><p className="text-sm opacity-70 mt-1">Send a private message and contact number to the job poster.</p><div className="space-y-3 mt-4"><textarea required maxLength={1000} className="w-full p-3 rounded-xl bg-white/80 border" rows={3} placeholder="Write a short message about your interest" value={comment} onChange={e=>setComment(e.target.value)}/><input required className="w-full p-3 rounded-xl bg-white/80 border" inputMode="numeric" maxLength={10} placeholder="Your contact number" value={contactPhone} onChange={e=>setContactPhone(e.target.value)}/><button disabled={sending||!comment.trim()||contactPhone.replace(/\D/g,'').length!==10} className="btn bg-ember text-white disabled:opacity-50" onClick={sendInterest}>{sending?'Sending…':'Send private interest'}</button></div></section>}
    {isOwner&&<p className="mt-5 text-sm opacity-70">You posted this job. View private messages from interested people in your dashboard.</p>}
    {getUser()&&<button className="btn glass mt-6 ml-2" onClick={async()=>{try{const r=await api.post(`/saved/${id}`);setMsg(r.data.saved?"Saved ✓":"Removed from saved");}catch(e){setMsg(errMsg(e));}}}>Save</button>}{getUser()&&<button className="block text-xs underline mt-3" onClick={report}>Report this listing</button>}{msg&&<p className="mt-2 text-sm font-semibold">{msg}</p>}
    <div className="glass p-5 mt-8 sticky bottom-24 md:bottom-4">
      {user&&isOpen&&!isOwner&&<a href="#show-interest" className="btn mb-3 block bg-ember text-center text-white">Show Interest</a>}
      {!user&&isOpen&&!isOwner&&<Link to="/login" className="btn mb-3 block bg-ember text-center text-white">Log in to contact the employer</Link>}
      {user&&!phone&&isOpen&&!isOwner&&<button disabled={busy} onClick={reveal} className="btn bg-navy text-white w-full disabled:opacity-50">{busy?'Please wait…':'Reveal Phone Number'}</button>}
      {phone&&<motion.div initial={{opacity:0,scale:.8}} animate={{opacity:1,scale:1}} className="flex flex-wrap items-center justify-between gap-2"><span className="text-xl sm:text-2xl font-bold">{phone}</span>
        <a href={`tel:${phone}`} className="btn bg-emerald text-white">Call</a><button className="btn bg-navy text-white" onClick={()=>{navigator.clipboard.writeText(phone);setCopied(true);}}>{copied?'Copied':'Copy'}</button></motion.div>}
      {err&&<p className="text-red-600 mt-2 text-sm">{err}</p>}</div>
  </article>;
}
