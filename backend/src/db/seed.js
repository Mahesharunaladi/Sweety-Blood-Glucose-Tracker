import bcrypt from 'bcryptjs';
import { initializeDatabase, pool } from '../config/db.js';

// Opt-in reviewer accounts. Running this script resets these reserved demo passwords.
const demoDoctor = { name: 'Dr. Maya Chen', email: 'doctor.demo@sweety.local', password: 'SweetyDoctor2026!' };
const demoPatients = [
  { name: 'Ava Patel', email: 'ava.demo@sweety.local', password: 'SweetyPatient2026!' },
  { name: 'Noah Kim', email: 'noah.demo@sweety.local', password: 'SweetyPatient2026!' }
];

try {
  await initializeDatabase();
  const ensureUser = async (user, role) => {
    const passwordHash = await bcrypt.hash(user.password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,$4)
       ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name,password_hash=EXCLUDED.password_hash,role=EXCLUDED.role
       RETURNING id,name,email,role`,
      [user.name, user.email, passwordHash, role]
    );
    return rows[0];
  };

  const doctor = await ensureUser(demoDoctor, 'doctor');
  const patients = [];
  for (const patient of demoPatients) patients.push(await ensureUser(patient, 'patient'));
  for (const patient of patients) {
    await pool.query('INSERT INTO doctor_patients(doctor_id,patient_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [doctor.id, patient.id]);
  }

  await pool.query(`INSERT INTO readings(user_id,reading_date,slot,value_mg_dl) VALUES
    ($1,CURRENT_DATE,'Morning (fasting)',108),
    ($1,CURRENT_DATE,'After breakfast',146),
    ($1,CURRENT_DATE,'After lunch',128),
    ($1,CURRENT_DATE - INTERVAL '1 day','Morning (fasting)',101),
    ($1,CURRENT_DATE - INTERVAL '1 day','After dinner',132),
    ($2,CURRENT_DATE,'Morning (fasting)',115)
    ON CONFLICT(user_id,reading_date,slot) DO NOTHING`, [patients[0].id, patients[1].id]);

  console.log(JSON.stringify({
    event: 'sweety_demo_seeded',
    doctor: { email: demoDoctor.email, password: demoDoctor.password },
    patients: demoPatients.map(patient => ({ email: patient.email, password: patient.password }))
  }));
} catch (error) {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
