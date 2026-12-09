import {Link} from 'react-router-dom';
import {Bookmark,Clock,MapPin} from 'lucide-react';
import {Job,daysLeft} from '../api';
import {categoryImage} from '../categoryImages';

type Props={job:Job; className?:string; onSave?:()=>void; previewOnly?:boolean};

export default function JobCard({job,className='',onSave,previewOnly=false}:Props){
  return <article className={`relative rounded-3xl overflow-hidden bg-white shadow-lg ${className}`}>
    {onSave&&!previewOnly&&<button aria-label="Save job" onClick={onSave} className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2"><Bookmark size={16}/></button>}
    <Link to={previewOnly?'/login':`/jobs/${job.id}`} className="block">
      <div className="relative min-h-40 flex items-end overflow-hidden bg-navy text-white">
        <img src={categoryImage(job.category,640)} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover"/>
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/35 to-transparent"/>
        <div className="relative p-4">
          <p className="text-[10px] tracking-widest">{job.category.toUpperCase()}</p>
          <h3 className="font-serif text-xl font-semibold">{job.title}</h3>
        </div>
      </div>
      <div className="p-4">
        {previewOnly
          ?<p className="text-sm font-semibold text-ember">Sign in to view job details</p>
          :<>
            <p className="text-sm opacity-70 flex gap-1 items-center"><MapPin size={14}/>{[job.district,job.state].filter(Boolean).join(', ')}</p>
            {job.salaryMin!=null&&<p className="text-ember font-semibold mt-1">₹{job.salaryMin}{job.salaryMax?`–${job.salaryMax}`:''} {job.paymentType?.toLowerCase()}</p>}
            <p className="text-xs mt-2 flex gap-1 items-center"><Clock size={12}/>{daysLeft(job)} days left · {job.vacancies} vacancies</p>
          </>}
      </div>
    </Link>
  </article>;
}
