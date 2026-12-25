import { pool } from '../config/db.js';
import { buildReports } from './reportsController.js';
const forbidden = res => res.status(403).json({ error: 'Doctor access is required.' });
export async function listPatientDoctors(req, res, next) {
  if (req.user.role !== 'patient') return res.status(403).json({ error: 'Patient access is required.' });
  try {
    const { rows } = await pool.query(`SELECT u.id,u.name,u.email FROM doctor_patients dp JOIN users u ON u.id=dp.doctor_id WHERE dp.patient_id=$1 AND u.role='doctor' ORDER BY u.name`, [req.user.id]);
    return res.json(rows);
  } catch (error) { next(error); }
}
export async function connectPatientToDoctor(req, res, next) {
  if (req.user.role !== 'patient') return res.status(403).json({ error: 'Patient access is required.' });
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!email) return res.status(400).json({ error: 'Enter your doctor’s email address.' });
  try {
    const doctor = await pool.query(`SELECT id,name,email FROM users WHERE email=$1 AND role='doctor'`, [email]);
    if (!doctor.rowCount) return res.status(404).json({ error: 'No doctor account was found for that email.' });
    await pool.query('INSERT INTO doctor_patients(doctor_id,patient_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [doctor.rows[0].id, req.user.id]);
    return res.status(201).json(doctor.rows[0]);
  } catch (error) { next(error); }
}
export async function listAssignedPatients(req, res, next) {
  if (req.user.role !== 'doctor') return forbidden(res);
  try {
    const { rows } = await pool.query(`SELECT u.id,u.name,EXISTS(SELECT 1 FROM doctor_patients dp WHERE dp.doctor_id=$1 AND dp.patient_id=u.id) AS assigned FROM users u WHERE u.role='patient' ORDER BY u.name,u.id`, [req.user.id]);
    return res.json(rows);
  } catch (error) { next(error); }
}
export async function getAssignedPatientReport(req, res, next) {
  if (req.user.role !== 'doctor') return forbidden(res);
  const patientId = Number(req.params.patientId);
  if (!Number.isSafeInteger(patientId) || patientId < 1) return res.status(404).json({ error: 'Patient not found.' });
  try {
    const assigned = await pool.query(`SELECT u.id FROM doctor_patients dp JOIN users u ON u.id=dp.patient_id WHERE dp.doctor_id=$1 AND dp.patient_id=$2 AND u.role='patient'`, [req.user.id, patientId]);
    if (!assigned.rowCount) return res.status(403).json({ error: 'This patient is not assigned to your account.' });
    return res.json(await buildReports(patientId, req.query.date));
  } catch (error) { if (error.message === 'Please select a valid date.') return res.status(400).json({ error: error.message }); next(error); }
}
