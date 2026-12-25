import {useCallback,useEffect,useMemo,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {motion} from 'framer-motion';
import {ArrowRight,LockKeyhole,Mail,UserRound} from 'lucide-react';
import {api} from './services/api.js';
import TopBar from './components/TopBar.jsx';
import ReportTabs,{tabs} from './components/ReportTabs.jsx';
import BentoReports from './components/BentoReports.jsx';
import SlotCard,{slotOptions} from './components/SlotCard.jsx';
import ReadingModal from './components/ReadingModal.jsx';
import PatientDoctorLink from './components/PatientDoctorLink.jsx';
import ValidationBanner from './components/ValidationBanner.jsx';
import {localDate} from './utils/date.js';
import SweetyBrand from './components/SweetyBrand.jsx';
import DoctorView from './components/DoctorView.jsx';

const today=localDate;
function AuthView({ register = false, role = 'patient', onAuth }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (register && !name.trim()) return setError('Please enter your name.');
    if (!email.trim() || !password) return setError('Please enter your email and password.');
    setBusy(true);
    try {
      await onAuth(register, { name, email, password, role });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-glow" />
      <div className="auth-layout">
        <section className="auth-story">
          <SweetyBrand />
          <div className="auth-story-copy">
            <p className="eyebrow"><span className="live-dot" /> GLUCOSE, WITH CLARITY</p>
            <h2>Know your rhythm.<br /><span>Care for tomorrow.</span></h2>
            <p>Four small daily check-ins can reveal patterns worth noticing.</p>
            <div className="auth-ribbon" aria-hidden="true"><i /><i /><i /><i /></div>
          </div>
        </section>
        <motion.section className="auth-card card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <p className="eyebrow">YOUR HEALTH, IN FOCUS</p>
          <h1>{register ? `Create your ${role} account` : role === 'doctor' ? 'Doctor sign in' : 'Welcome back'}</h1>
          <p className="auth-copy">{register ? 'A clearer view of glucose care, one check-in at a time.' : role === 'doctor' ? 'Sign in to review reports shared by your patients.' : 'Sign in to check your glucose trends and daily readings.'}</p>
          <div className="auth-role-switch" aria-label="Choose account type">
            <Link className={role === 'patient' ? 'selected' : ''} to={register ? '/register' : '/login'}>Patient</Link>
            <Link className={role === 'doctor' ? 'selected' : ''} to={register ? '/doctor/register' : '/doctor/login'}>Doctor</Link>
          </div>
          <form onSubmit={submit}>
            <ValidationBanner message={error} />
            {register && <label className="field-label">FULL NAME<div className="input-wrap"><UserRound size={16} /><input autoComplete="name" aria-label="Name" value={name} onChange={event => setName(event.target.value)} placeholder="Your name" /></div></label>}
            <label className="field-label">EMAIL ADDRESS<div className="input-wrap"><Mail size={16} /><input autoComplete="email" type="email" aria-label="Email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" /></div></label>
            <label className="field-label">PASSWORD<div className="input-wrap"><LockKeyhole size={16} /><input autoComplete={register ? 'new-password' : 'current-password'} type="password" aria-label="Password" value={password} onChange={event => setPassword(event.target.value)} placeholder={register ? 'At least 8 characters' : 'Your password'} /></div></label>
            {register && <p className="auth-hint">Use at least 8 characters.</p>}
            <button className="primary-btn auth-submit" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}<ArrowRight size={16} /></button>
          </form>
          <p className="auth-switch">{register ? 'Already have an account?' : 'New to Sweety?'} <Link to={register ? (role === 'doctor' ? '/doctor/login' : '/login') : (role === 'doctor' ? '/doctor/register' : '/register')}>{register ? 'Sign in' : 'Create account'}</Link></p>
        </motion.section>
      </div>
      <p className="auth-foot">PRIVATE BY DESIGN <i /> BUILT FOR YOUR DAILY ROUTINE</p>
    </main>
  );
}
export default function App(){const location=useLocation();const route=location.pathname;const[user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('sweety-user'));}catch{return null;}}),[date,setDate]=useState(today),[readings,setReadings]=useState([]),[report,setReport]=useState(null),[active,setActive]=useState('daily'),[modal,setModal]=useState(false),[editing,setEditing]=useState(null),[initialSlot,setInitialSlot]=useState('Morning (fasting)'),[loading,setLoading]=useState(false),[error,setError]=useState('');const navigate=useNavigate();const isAuth=Boolean(localStorage.getItem(api.tokenKey)&&user);const refresh=useCallback(async()=>{if(!isAuth)return;setLoading(true);setError('');try{const[r,p]=await Promise.all([api.readings(date),api.report(date)]);setReadings(r);setReport(p);}catch(e){setError(e.message);if(e.message==='Please log in to continue.')logout();}finally{setLoading(false);}},[date,isAuth]);useEffect(()=>{refresh();},[refresh]);const selectedReadings=useMemo(()=>readings.filter(r=>String(r.date).slice(0,10)===date),[readings,date]);function go(path){navigate(path);}async function authAction(register,body){const result=register?await api.register(body):await api.login(body);if(!register&&result.user.role!==body.role)throw new Error(`This is a ${result.user.role} account. Choose ${result.user.role} sign in.`);localStorage.setItem(api.tokenKey,result.token);localStorage.setItem('sweety-user',JSON.stringify(result.user));setUser(result.user);go('/');}function logout(){localStorage.removeItem(api.tokenKey);localStorage.removeItem('sweety-user');setUser(null);setReadings([]);setReport(null);go('/login');}function openAdd(slot='Morning (fasting)'){setEditing(null);setInitialSlot(slot);setModal(true);}function openEdit(reading){setEditing(reading);setInitialSlot(reading.slot);setModal(true);}async function save(body,id){if(id)await api.update(id,body);else await api.create(body);await refresh();}async function remove(reading){if(!window.confirm(`Delete ${slotOptions.find(s=>s[0]===reading.slot)?.[1]} reading?`))return;try{await api.remove(reading.id);await refresh();}catch(e){setError(e.message);}}
  if(!isAuth){const registering=route.endsWith('/register');const role=route.startsWith('/doctor/')?'doctor':'patient';return <AuthView key={route} register={registering} role={role} onAuth={authAction}/>;}
  if(user.role==='doctor')return <DoctorView user={user} onLogout={logout}/>;
  const selectedTab=tabs.find(t=>t[0]===active)?.[1];const tabRange=active==='daily'?new Date(`${date}T12:00:00`).toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'}):active==='monthToDate'?`1 ${new Date(`${date}T12:00:00`).toLocaleDateString('en',{month:'short'})} – ${new Date(`${date}T12:00:00`).toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'})}`:(()=>{const d=new Date(`${date}T12:00:00`);d.setDate(0);return `1 ${d.toLocaleDateString('en',{month:'short'})} – ${d.toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'})}`;})();
  return <main className="dashboard"><TopBar date={date} onDateChange={setDate} count={selectedReadings.length} user={user} onLogout={logout}/><div className="dashboard-content"><section className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> GLUCOSE TELEMETRY</div><h1>Your daily <span>overview.</span></h1><p>Small check-ins. A clearer picture of your health.</p></div><div className="today-chip"><span>REPORTING FOR</span><strong>{new Date(`${date}T12:00:00`).toLocaleDateString('en',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</strong></div></section>{error&&<ValidationBanner message={error}/>}<section className="reports-section"><div className="section-heading"><div><h2>Reports</h2><span>{tabRange}</span></div><ReportTabs active={active} onChange={setActive}/></div>{loading?<div className="loading card">Loading your data…</div>:<BentoReports report={report} active={active} date={date} onAdd={openAdd}/>}</section><section className="readings-section"><div className="section-heading"><div><h2>Daily readings</h2><span>Four checkpoints, one day at a time</span></div><span className="section-count mono">{selectedReadings.length}<i>/4</i></span></div><motion.div className="slots-grid" key={date} initial="hidden" animate="visible" variants={{visible:{transition:{staggerChildren:.06}}}}>{slotOptions.map(([slot])=><motion.div key={slot} variants={{hidden:{opacity:0,y:10},visible:{opacity:1,y:0}}}><SlotCard slot={slot} reading={selectedReadings.find(r=>r.slot===slot)} onAdd={openAdd} onEdit={openEdit} onDelete={remove}/></motion.div>)}</motion.div></section><PatientDoctorLink/><footer className="dashboard-footer"><span> SWEETY <span className="brand-dot">.</span></span><span>Consistency over perfection.</span></footer></div><ReadingModal open={modal} reading={editing} initialSlot={initialSlot} date={date} readings={readings} onClose={()=>setModal(false)} onSave={save}/></main>;
}
