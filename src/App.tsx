import {Routes,Route,Link,useLocation,Navigate} from 'react-router-dom';
import {AnimatePresence,motion} from 'framer-motion';
import {Home,Briefcase,PlusCircle,User,Users,LayoutDashboard} from 'lucide-react';
import Landing from './pages/Landing'; import Jobs from './pages/Jobs'; import JobDetail from './pages/JobDetail'; import Auth from './pages/Auth'; import PostJob from './pages/PostJob';
import {getUser} from './api'; import Magazine from './pages/Magazine'; import Workers from './pages/Workers'; import Dashboard from './pages/Dashboard'; import {t,toggleLang} from './i18n';
const baseLinks=[['/','Home',Home],['/magazine','Find Jobs',Briefcase],['/workers','Find Workers',Users],['/post','Publish a Job',PlusCircle],['/dashboard','My Dashboard',LayoutDashboard],['/login','Profile',User]] as const;
export default function App(){
  const loc=useLocation(); const user=getUser();
  const links=baseLinks;
  const member=user&&user.role!=='ADMIN';
  return <>
    <nav className="glass fixed top-3 left-1/2 -translate-x-1/2 z-50 hidden md:flex gap-8 px-8 py-3 items-center">
      <b className="font-serif text-lg">Telangana Jobs</b>
      {links.map(([to,l])=><Link key={to} to={to} className="relative">{t(l)}{(loc.pathname===to||l==='Find Jobs'&&loc.pathname==='/jobs')&&<motion.span layoutId="u" className="absolute -bottom-1 left-0 right-0 h-0.5 bg-ember"/>}</Link>)}
    <button onClick={toggleLang} className="text-xs border rounded-full px-3 py-1">తెలుగు / EN</button></nav>
    <nav className="glass fixed bottom-3 left-3 right-3 z-50 flex md:hidden justify-around py-2">
      {links.map(([to,l,I])=><Link key={to} to={to} className={`flex flex-col items-center text-xs ${loc.pathname===to?'text-ember':''}`}><I size={20}/>{t(l)}</Link>)}
    </nav>
    <AnimatePresence mode="wait"><motion.main key={loc.pathname} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="pt-24 pb-24 px-4 max-w-6xl mx-auto">
      <Routes location={loc}>
        <Route path="/" element={<Landing/>}/><Route path="/jobs" element={<Jobs/>}/><Route path="/jobs/:id" element={<JobDetail/>}/>
        <Route path="/magazine" element={<Magazine/>}/><Route path="/workers" element={<Workers/>}/><Route path="/dashboard" element={<Dashboard/>}/><Route path="/login" element={<Auth/>}/>
        <Route path="/post" element={member?<PostJob/>:<Navigate to="/login"/>}/><Route path="/post/:id" element={member?<PostJob/>:<Navigate to="/login"/>}/>
      </Routes></motion.main></AnimatePresence></>;
}
