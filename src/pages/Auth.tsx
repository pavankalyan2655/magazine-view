import {useState} from 'react'; import {useNavigate} from 'react-router-dom'; import {motion} from 'framer-motion'; import {Eye,EyeOff} from 'lucide-react'; import {api,clearSession,errMsg,getUser} from '../api';
export default function Auth(){
  const nav=useNavigate(); const [mode,setMode]=useState<'login'|'signup'>('login'); const [show,setShow]=useState(false);
  const [f,setF]=useState({name:'',mobile:'',email:'',password:'',identifier:''}); const [err,setErr]=useState(''); const [busy,setBusy]=useState(false);
  const set=(k:string)=>(e:any)=>setF({...f,[k]:e.target.value});
  const submit=async(e:any)=>{e.preventDefault();setErr('');
    setBusy(true); try{ const r=mode==='login'?await api.post('/auth/login',{identifier:f.identifier,password:f.password}):await api.post('/auth/signup',{name:f.name,mobile:f.mobile,email:f.email.trim().toLowerCase(),password:f.password});
      localStorage.setItem('token',r.data.token);localStorage.setItem('user',JSON.stringify(r.data.user));localStorage.setItem('sessionLastActivity',String(Date.now()));nav('/jobs');location.reload(); }catch(x){setErr(errMsg(x));}finally{setBusy(false);} };
  const u=getUser(); if(u) return <div className="glass p-8 max-w-md mx-auto text-center"><h2 className="font-serif text-3xl">Hello, {u.name}</h2><p className="opacity-70">Your account can find work and publish jobs. Sessions automatically end after 30 minutes of inactivity.</p><button className="btn bg-navy text-white mt-4" onClick={()=>{clearSession();location.href='/';}}>Log out</button></div>;
  const inp="w-full p-3 rounded-xl bg-white/70 border border-transparent focus:border-ember outline-none transition";
  return <motion.div initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} className="glass p-5 sm:p-8 max-w-md mx-auto">
    <h2 className="font-serif text-3xl font-bold">{mode==='login'?'Welcome Back':'Create Your Account'}</h2>
    <p className="opacity-70 mb-4">{mode==='login'?'Your next opportunity is just around the corner.':'One account to find work, connect with people, and publish jobs.'}</p>
    <form onSubmit={submit} className="space-y-3">
      {mode==='signup'?<><input required className={inp} placeholder="Full name" value={f.name} onChange={set('name')}/><input required className={inp} placeholder="Mobile number" inputMode="numeric" maxLength={10} value={f.mobile} onChange={set('mobile')}/>
        <input required className={inp} type="email" placeholder="Email address" value={f.email} onChange={set('email')}/>
        </>
      :<input required className={inp} placeholder="Mobile number or email" value={f.identifier} onChange={set('identifier')}/>}
      <div className="relative"><input required className={inp} type={show?'text':'password'} placeholder="Password (at least 8 characters)" value={f.password} onChange={set('password')}/><button type="button" aria-label="Toggle password" className="absolute right-3 top-3" onClick={()=>setShow(!show)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
      {err&&<p className="text-red-600 text-sm">{err}</p>}
      <button disabled={busy} className="btn bg-navy text-white w-full">{busy?'Please wait…':mode==='login'?'Login':'Create Account'}</button></form>
    <button className="mt-4 text-sm underline" onClick={()=>{setMode(mode==='login'?'signup':'login');setErr('');}}>{mode==='login'?'Create Account':'I already have an account'}</button>
  </motion.div>;
}
