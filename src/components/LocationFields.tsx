import {useEffect,useState} from 'react';
import {api,errMsg,expectLocations} from '../api';

type Props={
  state:string;
  district:string;
  onStateChange:(value:string)=>void;
  onDistrictChange:(value:string)=>void;
  className?:string;
  required?:boolean;
};

export default function LocationFields({state,district,onStateChange,onDistrictChange,className='',required=false}:Props){
  const [locations,setLocations]=useState<Record<string,string[]>>({});
  const [err,setErr]=useState('');
  useEffect(()=>{api.get('/locations').then(r=>setLocations(expectLocations(r.data))).catch(e=>setErr(errMsg(e)));},[]);
  const districts=locations[state]||[];
  return <>
    <select aria-label="State" required={required} className={className} value={state} onChange={e=>onStateChange(e.target.value)}>
      <option value="">Select state</option>{Object.keys(locations).map(s=><option key={s}>{s}</option>)}
    </select>
    <select aria-label="District" required={required} disabled={!state} className={className} value={district} onChange={e=>onDistrictChange(e.target.value)}>
      <option value="">Select district</option>{districts.map(d=><option key={d}>{d}</option>)}
    </select>
    {err&&<p className="text-red-600 text-sm col-span-full">{err}</p>}
  </>;
}
