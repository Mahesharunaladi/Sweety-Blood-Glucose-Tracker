import { useEffect, useState } from 'react';
import { Stethoscope } from 'lucide-react';
import { api } from '../services/api.js';
import ValidationBanner from './ValidationBanner.jsx';

export default function PatientDoctorLink() {
  const [email, setEmail] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.patientDoctors().then(setDoctors).catch(failure => setError(failure.message));
  }, []);

  async function connect(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const doctor = await api.connectDoctor(email);
      setDoctors(current => current.some(item => item.id === doctor.id) ? current : [...current, doctor]);
      setEmail('');
      setMessage(`Connected to ${doctor.name}.`);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="doctor-link card">
      <div className="doctor-link-title"><span className="doctor-link-icon"><Stethoscope size={17} /></span><div><h2>Your care team</h2><p>Connect a doctor to let them review your reports.</p></div></div>
      <form onSubmit={connect} className="doctor-link-form"><label className="sr-only" htmlFor="doctor-email">Doctor account email</label><input id="doctor-email" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="Doctor’s account email" required/><button className="secondary-btn" disabled={busy}>{busy ? 'Connecting…' : 'Connect doctor'}</button></form>
      {error && <ValidationBanner message={error} />}
      {message && <p className="doctor-link-message" role="status">{message}</p>}
      {doctors.length > 0 && <p className="connected-doctors">Connected: {doctors.map(doctor => doctor.name).join(', ')}</p>}
    </section>
  );
}
