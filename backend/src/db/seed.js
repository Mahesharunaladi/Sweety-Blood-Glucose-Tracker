import bcrypt from 'bcryptjs';
import { pool, initializeDatabase } from '../config/db.js';

const demoDoctor = { name: 'Dr. Maya Chen', email: 'doctor@sweety.local', password: 'SweetyDoctor2026!' };
const demoPatients = [
  { name: 'Ava Patel', email: 'ava@sweety.local', password: 'SweetyPatient2026!' },
  { name: 'Noah Kim', email: 'noah@sweety.local', password: 'SweetyPatient2026!' }
];
try {
  await initializeDatabase();
  const createUser = async (user, role) => {
    const hash = await bcrypt.hash(user.password, 10);
    const { rows } = await pool.query(`INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,$4) ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name,role=EXCLUDED.role RETURNING id,name,email,role`, [user.name, user.email, hash, role]);
    return rows[0];
  };
  const doctor = await createUser(demoDoctor, 'doctor');
  const patients = [];
  for (const patient of demoPatients) patients.push(await createUser(patient, 'patient'));
  for (const patient of patients) await pool.query('INSERT INTO doctor_patients(doctor_id,patient_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [doctor.id, patient.id]);
  const seeded = await pool.query('SELECT COUNT(*)::int AS count FROM readings WHERE user_id=$1', [patients[0].id]);
  if (seeded.rows[0].count === 0) {
    await pool.query(`INSERT INTO readings(user_id,reading_date,slot,value_mg_dl) VALUES
      ($1,CURRENT_DATE,'Morning (fasting)',108),($1,CURRENT_DATE,'After breakfast',146),($1,CURRENT_DATE - INTERVAL '1 day','Morning (fasting)',101),($1,CURRENT_DATE - INTERVAL '1 day','After dinner',132)`, [patients[0].id]);
  }
  console.log(JSON.stringify({ event: 'sweety_demo_seeded', doctor: demoDoctor.email, patients: patients.map(patient => patient.email) }));
} catch (error) {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally { await pool.end(); }
