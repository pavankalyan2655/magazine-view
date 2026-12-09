import {Routes,Route,Link,useLocation,Navigate} from 'react-router-dom';
import {AnimatePresence,motion} from 'framer-motion';
import {Home,Briefcase,PlusCircle,User,Users,LayoutDashboard,Mail} from 'lucide-react';
import Landing from './pages/Landing'; import Jobs from './pages/Jobs'; import JobDetail from './pages/JobDetail'; import Auth from './pages/Auth'; import PostJob from './pages/PostJob';
import {clearSession,getUser,SESSION_TIMEOUT_MS} from './api'; import Magazine from './pages/Magazine'; import Workers from './pages/Workers'; import Dashboard from './pages/Dashboard'; import {t,toggleLang} from './i18n';
import {useEffect} from 'react';
const baseLinks=[['/','Home',Home],['/magazine','Find Jobs',Briefcase],['/workers','Find Workers',Users],['/post','Publish a Job',PlusCircle],['/dashboard','My Dashboard',LayoutDashboard],['/login','Profile',User]] as const;
export default function App(){
  const loc=useLocation(); const user=getUser();
  const links=baseLinks;
  const member=user&&user.role!=='ADMIN';
  useEffect(()=>{
    const refresh=()=>{if(localStorage.getItem('token'))localStorage.setItem('sessionLastActivity',String(Date.now()));};
    const expire=()=>{if(getUser()===null&&localStorage.getItem('token')===null){}};
    const timer=window.setInterval(()=>{
      const last=Number(localStorage.getItem('sessionLastActivity')||0);
      if(localStorage.getItem('token')&&(!last||Date.now()-last>SESSION_TIMEOUT_MS)){clearSession();window.location.href='/login';}
    },60*1000);
    ['click','keydown','scroll','touchstart'].forEach(event=>window.addEventListener(event,refresh,{passive:true}));
    expire();
    return()=>{window.clearInterval(timer);['click','keydown','scroll','touchstart'].forEach(event=>window.removeEventListener(event,refresh));};
  },[]);
  return <>
    <nav className="glass fixed top-2 left-2 right-2 z-50 flex md:hidden items-center justify-between px-3 py-2">
      <Link to="/" className="flex min-w-0 items-center gap-2">
        <img src="/jobs-anywhere-logo.jpg" alt="Jobs Anywhere" className="h-9 w-9 shrink-0 rounded-full object-cover"/>
        <b className="truncate font-serif text-base">Jobs Anywhere</b>
      </Link>
      <div className="flex shrink-0 items-center gap-2">
        {user?<button onClick={()=>{clearSession();window.location.href='/login';}} className="rounded-full border px-2.5 py-1 text-xs">Logout</button>:<Link to="/login" className="rounded-full border px-2.5 py-1 text-xs">Login</Link>}
        <button onClick={toggleLang} className="rounded-full border px-2.5 py-1 text-xs">తెలుగు / EN</button>
      </div>
    </nav>
    <nav className="glass fixed top-3 left-3 right-3 z-50 hidden md:flex items-center justify-between gap-3 px-3 py-2">
      <Link to="/" className="flex shrink-0 items-center gap-2">
        <img src="/jobs-anywhere-logo.jpg" alt="Jobs Anywhere" className="h-8 w-8 rounded-full object-cover"/>
        <b className="whitespace-nowrap font-serif text-sm lg:text-base">Jobs Anywhere</b>
      </Link>
      <div className="flex min-w-0 flex-1 items-center justify-center gap-2 xl:gap-5">
        {links.map(([to,l])=><Link key={to} to={to} className="relative whitespace-nowrap text-[11px] lg:text-xs xl:text-sm">{t(l)}{(loc.pathname===to||l==='Find Jobs'&&loc.pathname==='/jobs')&&<motion.span layoutId="u" className="absolute -bottom-1 left-0 right-0 h-0.5 bg-ember"/>}</Link>)}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {user?<button onClick={()=>{clearSession();window.location.href='/login';}} className="whitespace-nowrap rounded-full border px-2 py-1 text-[11px] lg:px-3 lg:text-xs">Logout</button>:<Link to="/login" className="whitespace-nowrap rounded-full border px-2 py-1 text-[11px] lg:px-3 lg:text-xs">Login</Link>}
        <button onClick={toggleLang} className="whitespace-nowrap rounded-full border px-2 py-1 text-[11px] lg:px-3 lg:text-xs">తెలుగు / EN</button>
      </div>
    </nav>
    <nav className="glass mobile-bottom-nav fixed bottom-2 left-2 right-2 z-50 grid grid-cols-6 items-end gap-0 px-1 py-2 md:hidden">
      {links.map(([to,l,I])=><Link key={to} to={to} className={`flex min-w-0 flex-col items-center gap-1 px-0.5 text-center text-[9px] leading-tight ${loc.pathname===to?'text-ember':''}`}><I size={19}/><span className="w-full truncate">{t(l)}</span></Link>)}
    </nav>
    <AnimatePresence mode="wait"><motion.main key={loc.pathname} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="mx-auto w-full max-w-6xl px-3 pt-28 pb-12 sm:px-4 md:px-6 md:pt-32">
      <Routes location={loc}>
        <Route path="/" element={<Landing/>}/><Route path="/jobs" element={member?<Jobs/>:<Navigate to="/login" replace/>}/><Route path="/jobs/:id" element={member?<JobDetail/>:<Navigate to="/login" replace/>}/>
        <Route path="/magazine" element={<Magazine/>}/><Route path="/workers" element={<Workers/>}/><Route path="/dashboard" element={<Dashboard/>}/><Route path="/login" element={<Auth/>}/>
        <Route path="/post" element={member?<PostJob/>:<Navigate to="/login"/>}/><Route path="/post/:id" element={member?<PostJob/>:<Navigate to="/login"/>}/>
      </Routes></motion.main></AnimatePresence>
    <footer className="mb-[5.5rem] border-t border-navy/10 bg-navy px-4 py-8 text-white md:mb-0">
        <div className="safety-ticker mx-auto mb-8 max-w-6xl overflow-hidden rounded-xl bg-amber-100 py-2 text-navy" role="status" aria-label="Job safety disclaimer">
          <div className="safety-ticker-track flex w-max items-center gap-10 whitespace-nowrap text-xs font-semibold md:text-sm">
            <span>Please verify every job posting. Do not trust blindly. Do not pay anyone who promises a job—legitimate employers pay you, not the other way around.</span>
            <span aria-hidden="true">జీతం ఇవ్వాల్సిన ఉద్యోగం కోసం ఎవరికీ డబ్బు చెల్లించవద్దు. పోస్టు చేసిన ఉద్యోగాన్ని నమ్మడానికి ముందు ఎప్పుడూ తనిఖీ చేయండి.</span>
            <span aria-hidden="true">Please verify every job posting. Do not trust blindly. Do not pay anyone who promises a job—legitimate employers pay you, not the other way around.</span>
            <span aria-hidden="true">జీతం ఇవ్వాల్సిన ఉద్యోగం కోసం ఎవరికీ డబ్బు చెల్లించవద్దు. పోస్టు చేసిన ఉద్యోగాన్ని నమ్మడానికి ముందు ఎప్పుడూ తనిఖీ చేయండి.</span>
          </div>
        </div>
      <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2 md:grid-cols-3">
        <div>
          <Link to="/" className="flex items-center gap-3">
            <img src="/jobs-anywhere-logo.jpg" alt="Jobs Anywhere" className="h-12 w-12 rounded-full object-cover"/>
            <div>
              <p className="font-serif text-xl font-bold">Jobs Anywhere</p>
              <p className="text-xs text-white/70">By Taraskies</p>
            </div>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">Connecting job seekers and employers across India with local opportunities.</p>
        </div>
        <div>
          <h2 className="font-serif text-lg font-bold">Quick links</h2>
          <nav className="mt-3 grid gap-2 text-sm text-white/80">
            <Link to="/magazine" className="hover:text-white">Find Jobs</Link>
            <Link to="/workers" className="hover:text-white">Find Workers</Link>
            <Link to="/post" className="hover:text-white">Publish a Job</Link>
            <Link to="/dashboard" className="hover:text-white">My Dashboard</Link>
          </nav>
        </div>
        <div>
          <h2 className="font-serif text-lg font-bold">Support</h2>
          <p className="mt-3 text-sm text-white/75">Need help or want to report an issue?</p>
          <a href="mailto:support@taraskies.com" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-amber-300">
            <Mail size={16}/>support@taraskies.com
          </a>
        </div>
      </div>
      <div className="mx-auto mt-8 flex max-w-6xl flex-col gap-2 border-t border-white/10 pt-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Jobs Anywhere by Taraskies. All rights reserved.</p>
        <p>Verify jobs and never pay for employment opportunities.</p>
      </div>
    </footer>
  </>;
}
