import {FormEvent,useEffect,useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {ArrowRight,Search} from 'lucide-react';
import {api,errMsg,Job,expectArray,getUser} from '../api';
import JobCard from '../components/JobCard';
import LocationFields from '../components/LocationFields';
import {categoryImage} from '../categoryImages';
import {t} from '../i18n';

function Count({n}:{n:number}){
  const [value,setValue]=useState(0);
  useEffect(()=>{
    let current=0;
    const id=setInterval(()=>{
      current+=Math.max(1,Math.ceil(n/30));
      if(current>=n){current=n;clearInterval(id);}
      setValue(current);
    },30);
    return ()=>clearInterval(id);
  },[n]);
  return <>{value}</>;
}

export default function Landing(){
  const navigate=useNavigate();
  const user=getUser();
  const [stats,setStats]=useState<Record<string,number>|null>(null);
  const [statsError,setStatsError]=useState('');
  const [categories,setCategories]=useState<string[]>([]);
  const [categoriesError,setCategoriesError]=useState('');
  const [category,setCategory]=useState('');
  const [state,setState]=useState('');
  const [district,setDistrict]=useState('');
  const [featured,setFeatured]=useState<Job[]|null>(null);
  const [featuredError,setFeaturedError]=useState('');
  const homeCategories=['Daily Labour','Hotel and Restaurant Staff','Electricians','Information Technology'].filter(item=>categories.includes(item));

  useEffect(()=>{
    api.get('/stats').then(r=>setStats(r.data)).catch(e=>setStatsError(errMsg(e)));
    api.get('/categories').then(r=>setCategories(expectArray<string>(r.data,'categories'))).catch(e=>setCategoriesError(errMsg(e)));
    api.get('/jobs',{params:{size:3}})
      .then(r=>setFeatured(expectArray<Job>(r.data?.content,'featured jobs')))
      .catch(e=>setFeaturedError(errMsg(e)));
  },[]);

  const search=(event:FormEvent)=>{
    event.preventDefault();
    const params=new URLSearchParams({category,state,district});
    navigate(`/jobs?${params.toString()}`);
  };

  return <div className="space-y-12">
    <section className="relative isolate min-h-[20rem] overflow-hidden rounded-[2rem] bg-navy text-white shadow-2xl md:min-h-[22rem]">
      <img src={categoryImage('Daily Labour',1440)} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover"/>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/95 via-navy/75 to-navy/20"/>
      <div className="max-w-3xl px-5 py-8 sm:px-6 md:px-12 md:py-12">
        <p className="text-sm font-semibold tracking-[0.2em] text-amber-300">LOCAL PEOPLE. LOCAL WORK.</p>
        <h1 className="mt-3 font-serif text-4xl font-extrabold leading-[1.05] sm:text-5xl md:text-6xl">Find good work.<br/>Hire local talent.</h1>
        <p className="mt-5 max-w-xl text-lg text-white/85">Discover real opportunities nearby, or find the right people for your business.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/magazine" className="btn inline-flex items-center gap-2 bg-ember text-white">Explore jobs <ArrowRight size={18}/></Link>
          <Link to="/post" className="btn bg-white text-navy">Publish a job</Link>
        </div>
        <p className="mt-4 text-sm text-white/75">One account to find work and publish jobs.</p>
      </div>
    </section>

    <section className="grid gap-4 md:grid-cols-2" aria-label="Choose what you need">
      <Link to="/magazine" className="glass block p-5 transition hover:-translate-y-1">
        <p className="text-xs font-bold uppercase tracking-widest text-ember">For job seekers</p>
        <h2 className="mt-2 font-serif text-2xl font-bold">Find Jobs</h2>
        <p className="mt-2 text-sm opacity-70">Sign in to browse and search job openings by category, state and district.</p>
      </Link>
      <Link to="/workers" className="glass block p-5 transition hover:-translate-y-1">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald">For employers</p>
        <h2 className="mt-2 font-serif text-2xl font-bold">Find Workers</h2>
        <p className="mt-2 text-sm opacity-70">Search registered people by skills and location. This private employer directory requires login to protect worker details.</p>
      </Link>
    </section>

    {user?<section className="glass p-5 md:p-7">
      <div className="mb-5">
        <h2 className="font-serif text-2xl font-bold md:text-3xl">Find a job near you</h2>
        <p className="mt-1 text-sm opacity-70">Choose a category and location to see matching openings.</p>
      </div>
      <form onSubmit={search} className="grid items-end gap-3 md:grid-cols-4">
        <label className="block text-sm font-medium">
          Job category
          <select required aria-label="Job category" value={category} onChange={e=>setCategory(e.target.value)} className="mt-1 w-full rounded-xl border border-navy/10 bg-white p-3">
            <option value="">Choose a category</option>
            {categories.map(item=><option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <LocationFields
          className="w-full rounded-xl border border-navy/10 bg-white p-3"
          state={state}
          district={district}
          required
          onStateChange={value=>{setState(value);setDistrict('');}}
          onDistrictChange={setDistrict}
        />
        <button type="submit" disabled={!category||!state||!district} className="btn inline-flex items-center justify-center gap-2 bg-ember text-white disabled:cursor-not-allowed disabled:opacity-50">
          <Search size={18}/> Search jobs
        </button>
      </form>
      {categoriesError&&<p role="alert" className="mt-3 text-sm text-red-700">{categoriesError}</p>}
    </section>:<section className="glass p-6 text-center">
      <h2 className="font-serif text-2xl font-bold">Sign in to browse jobs</h2>
      <p className="mt-2 text-sm opacity-70">Browse the previews below. Log in to see complete job details, contact employers, and show interest.</p>
      <Link to="/login" className="btn mt-4 inline-block bg-ember text-white">Login or create account</Link>
    </section>}

    <section>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold md:text-4xl">Latest opportunities</h2>
          <p className="mt-1 text-sm opacity-70">Current openings posted by people in the community.</p>
        </div>
        <Link to="/magazine" className="shrink-0 text-sm font-semibold text-ember">Browse all <ArrowRight className="ml-1 inline" size={16}/></Link>
      </div>
      {featuredError
        ?<p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{featuredError}</p>
        :featured===null
          ?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map(i=><div key={i} className="h-64 animate-pulse rounded-3xl bg-navy/10"/>)}</div>
          :featured.length
            ?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{featured.map(job=><JobCard key={job.id} job={job} previewOnly={!user}/>)}</div>
            :<div className="glass p-6 text-center">
              <p>No jobs have been posted yet. Be the first to share an opportunity.</p>
              <Link to="/post" className="btn mt-4 inline-block bg-ember text-white">Publish a job</Link>
            </div>}
    </section>

    <section>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold md:text-4xl">Explore job categories</h2>
          <p className="mt-1 text-sm opacity-70">Start with the kind of work you are looking for.</p>
        </div>
        <Link to="/magazine" className="shrink-0 text-sm font-semibold text-ember">All categories <ArrowRight className="ml-1 inline" size={16}/></Link>
      </div>
      {categoriesError
        ?<p role="alert" className="text-sm text-red-700">{categoriesError}</p>
        :<div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {homeCategories.map(item=><Link key={item} to={`/jobs?category=${encodeURIComponent(item)}`} className="group relative isolate flex h-40 items-end overflow-hidden rounded-3xl bg-navy p-4 text-white shadow-lg md:h-48">
            <img src={categoryImage(item,640)} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-300 group-hover:scale-105"/>
            <span className="absolute inset-0 -z-10 bg-gradient-to-t from-navy/95 via-navy/20 to-transparent"/>
            <span className="font-serif text-lg font-semibold leading-tight">{item}</span>
          </Link>)}
        </div>}
    </section>

    {stats&&<section className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {(['Active Jobs','Community Members','Jobs Published','Districts Covered'] as const).map((label,index)=>{
        const key=['activeJobs','registeredMembers','publishedJobs','districtsCovered'][index];
        return <div key={key} className="glass p-4 text-center">
          <div className="font-serif text-3xl font-bold"><Count n={stats[key]||0}/></div>
          <div className="text-sm opacity-70">{t(label)}</div>
        </div>;
      })}
    </section>}
    {statsError&&<p role="status" className="text-sm text-red-700">{statsError}</p>}
  </div>;
}
