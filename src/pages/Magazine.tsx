import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {motion} from 'framer-motion';
import {api,errMsg,Job,expectArray,getUser} from '../api';
import JobCard from '../components/JobCard';
import {categoryImage} from '../categoryImages';

const desc:Record<string,string>={'Daily Labour':'Construction, loading, farm and general helpers','House Workers':'Cleaning, cooking, babysitting and elder care','Electricians':'Home, commercial and installation work','Plumbers':'Pipelines, bathrooms and repairs','Hotel and Restaurant Staff':'Waiters, cooks, kitchen helpers, delivery','Sales and Shop Staff':'Sales, cashiers and shop assistants','Beauticians':'Stylists, makeup artists, salon assistants','Tuition Teachers':'School, home and online tutors','Drivers':'Car, auto and delivery drivers','Information Technology':'Software, support, networking and digital work','Other Services':'Painters, carpenters, AC and mechanics'};

function Row({title,category,sub}:{title:string;category?:string;sub:string}){
  const [jobs,setJ]=useState<Job[]|null>(null); const [err,setErr]=useState('');
  const previewOnly=!getUser();
  useEffect(()=>{setErr('');api.get('/jobs',{params:{category,size:10}}).then(r=>setJ(expectArray<Job>(r.data?.content,'job list'))).catch(e=>{setErr(errMsg(e));setJ([]);});},[category]);
  if(jobs&&jobs.length===0&&!err) return null;
  return <section className="mt-10">
    <div className="flex items-end justify-between gap-3"><div className="min-w-0"><h3 className="font-serif text-2xl font-bold sm:text-3xl">{title}</h3><p className="text-sm opacity-70">{sub}</p></div>
      {category&&<Link className="text-ember text-sm" to={`/jobs?category=${encodeURIComponent(category)}`}>See all →</Link>}</div>
    {err?<p role="alert" className="mt-3 text-sm text-red-700">{err}</p>:<div className="flex gap-4 overflow-x-auto snap-x pb-3 mt-3">{jobs?jobs.map(j=><JobCard key={j.id} job={j} previewOnly={previewOnly} className="snap-start shrink-0 w-64"/>):[1,2,3].map(i=><div key={i} className="shrink-0 w-64 h-44 rounded-3xl bg-navy/10 animate-pulse"/>)}</div>}
  </section>;
}

export default function Magazine(){
  const [counts,setC]=useState<Record<string,number>>({}); const [countsError,setCountsError]=useState('');
  useEffect(()=>{api.get('/categories/counts').then(r=>setC(r.data)).catch(e=>setCountsError(errMsg(e)));},[]);
  return <div>
    <h2 className="font-serif text-4xl md:text-5xl font-extrabold">What opportunity are you looking for?</h2>
    <p className="mt-3 opacity-70">Browse job previews. Sign in to view full job details and contact information.</p>
    <Row title="Featured Opportunities" sub="Fresh requirements from your neighbourhood"/>
    <Row title="Daily Labour Requirements" category="Daily Labour" sub="Work available around your district"/>
    <Row title="Hotel and Restaurant Hiring" category="Hotel and Restaurant Staff" sub="Kitchens and dining rooms are hiring"/>
    <Row title="Household Services" category="House Workers" sub="Trusted help for homes"/>
    <Row title="Skilled Workers Needed" category="Electricians" sub="Electricians and technicians"/>
    {countsError&&<p role="alert" className="mt-4 text-sm text-red-700">{countsError}</p>}
    <section className="mt-12"><h3 className="font-serif text-3xl font-bold">Browse by Category</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">{Object.keys(desc).map(c=><Link key={c} to={`/jobs?category=${encodeURIComponent(c)}`}>
        <motion.div whileHover={{scale:1.03}} whileTap={{scale:.97}} className="relative isolate h-52 rounded-3xl overflow-hidden bg-navy text-white shadow-lg">
          <img src={categoryImage(c,640)} alt="" loading="lazy" className="absolute inset-0 -z-20 w-full h-full object-cover"/>
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/30 to-transparent"/>
          <div className="absolute inset-x-0 bottom-0 p-4"><h4 className="font-serif text-lg font-semibold leading-tight">{c}</h4><p className="text-xs opacity-90">{desc[c]}</p><p className="text-xs mt-1 font-semibold">{counts[c]??0} open jobs</p></div>
        </motion.div></Link>)}</div></section>
  </div>;
}
