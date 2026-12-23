import { Router } from 'express';
import { getAssignedPatientReport, listAssignedPatients } from '../controllers/doctorController.js';
const router = Router();
router.get('/patients', listAssignedPatients);
router.get('/patients/:patientId/reports', getAssignedPatientReport);
export default router;
