import axios from 'axios';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api' });
api.interceptors.request.use(c => { const t = localStorage.getItem('token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
export const expectArray = <T,>(data: unknown, resource: string): T[] => {
  if (!Array.isArray(data)) throw new Error(`The server returned an invalid ${resource} response.`);
  return data;
};
export const expectLocations = (data: unknown): Record<string,string[]> => {
  if (!data || typeof data !== 'object' || Array.isArray(data)
    || Object.values(data).some(value => !Array.isArray(value) || value.some(item => typeof item !== 'string'))) {
    throw new Error('The server returned an invalid locations response.');
  }
  return data as Record<string,string[]>;
};
export type Job = { id: string; providerId?: string; title: string; category: string; district: string; description?: string; businessName?: string;
  salaryMin?: number; salaryMax?: number; paymentType?: string; workType?: string; vacancies?: number; skills?: string[];
  state?: string; status: string; location?: any; contactVisibility?: string; publishedAt: string; expiresAt: string };
export const daysLeft = (j: Job) => Math.max(0, Math.ceil((+new Date(j.expiresAt) - Date.now()) / 864e5));
export const errMsg = (e: unknown):string => {
  if(axios.isAxiosError(e)){
    const data=e.response?.data;
    if(data&&typeof data==='object'){
      const body=data as Record<string,unknown>;
      for(const key of ['message','detail','error']){
        if(typeof body[key]==='string'&&body[key].trim()) return body[key];
      }
    }
    if(!e.response){
      return e.code==='ECONNABORTED'
        ?'The request timed out. Please try again.'
        :'Unable to reach the server. Check your connection and try again.';
    }
    const messages:Record<number,string>={
      400:'Check the information you entered and try again.',
      401:'Please log in to continue.',
      403:'You do not have permission to do that.',
      404:'The requested item could not be found.',
      409:'This conflicts with an existing record.',
      410:'This item is no longer available.',
      429:'Too many requests. Please wait a moment and try again.',
      500:'The server could not complete your request. Please try again later.',
      502:'The server is temporarily unavailable. Please try again shortly.',
      503:'The service is temporarily unavailable. Please try again shortly.',
    };
    return messages[e.response.status]||'The request could not be completed. Please try again.';
  }
  if(e instanceof Error&&e.message) return e.message;
  return 'The request could not be completed. Please try again.';
};
export const SESSION_TIMEOUT_MS=30*60*1000;
export const clearSession=()=>{localStorage.removeItem('token');localStorage.removeItem('user');localStorage.removeItem('sessionLastActivity');};
export const getUser = () => {
  try {
    const token=localStorage.getItem('token');
    const lastActivity=Number(localStorage.getItem('sessionLastActivity')||0);
    if(!token) return null;
    if(!lastActivity||Date.now()-lastActivity>SESSION_TIMEOUT_MS){clearSession();return null;}
    localStorage.setItem('sessionLastActivity',String(Date.now()));
    return JSON.parse(localStorage.getItem('user')||'null');
  } catch {clearSession();return null;}
};
export const km=(a:{lat:number,lng:number},j:any)=>{const c=j.location?.coordinates;if(!c)return null;const r=Math.PI/180,R=6371,dl=(c[1]-a.lat)*r,dg=(c[0]-a.lng)*r;const h=Math.sin(dl/2)**2+Math.cos(a.lat*r)*Math.cos(c[1]*r)*Math.sin(dg/2)**2;return Math.round(2*R*Math.asin(Math.sqrt(h))*10)/10;};
