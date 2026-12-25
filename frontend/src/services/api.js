const TOKEN_KEY='sweety-token';
const API_BASE=import.meta.env.VITE_API_BASE_URL||'/api';
async function request(path,options={}){const token=localStorage.getItem(TOKEN_KEY);const response=await fetch(`${API_BASE}${path}`,{...options,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{ }),...options.headers}});if(response.status===204)return null;const data=await response.json();if(!response.ok){if(response.status===401){localStorage.removeItem(TOKEN_KEY);localStorage.removeItem('sweety-user');window.dispatchEvent(new Event('sweety:unauthorized'));}throw new Error(data.error||'Request failed.');}return data;}
export const api={
  tokenKey:TOKEN_KEY,
  login:body=>request('/auth/login',{method:'POST',body:JSON.stringify(body)}),
  register:body=>request('/auth/register',{method:'POST',body:JSON.stringify(body)}),
  readings:date=>request(`/readings?date=${date}`),
  report:date=>request(`/reports?date=${date}`),
  doctorPatients:()=>request('/doctor/patients'),
  doctorReport:(patientId,date)=>request(`/doctor/patients/${patientId}/reports?date=${date}`),
  patientDoctors:()=>request('/doctor/my-doctors'),
  connectDoctor:email=>request('/doctor/connect',{method:'POST',body:JSON.stringify({email})}),
  create:body=>request('/readings',{method:'POST',body:JSON.stringify(body)}),
  update:(id,body)=>request(`/readings/${id}`,{method:'PUT',body:JSON.stringify(body)}),
  remove:id=>request(`/readings/${id}`,{method:'DELETE'})
};
