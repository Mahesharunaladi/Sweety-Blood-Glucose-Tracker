import { pool } from '../config/db.js';
import { buildReports } from './reportsController.js';
const forbidden = res => res.status(403).json({ error: 'Doctor access is required.' });
export async function listAssignedPatients(req, res, next) {
  if (req.user.role !== 'doctor') return forbidden(res);
  try {
    const { rows } = await pool.query(`SELECT u.id,u.name,u.email FROM doctor_patients dp JOIN users u ON u.id=dp.patient_id WHERE dp.doctor_id=$1 AND u.role='patient' ORDER BY u.name`, [req.user.id]);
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
