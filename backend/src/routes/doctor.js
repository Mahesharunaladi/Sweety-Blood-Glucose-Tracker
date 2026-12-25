import { Router } from 'express';
import { connectPatientToDoctor, getAssignedPatientReport, listAssignedPatients, listPatientDoctors } from '../controllers/doctorController.js';
const router = Router();
router.get('/my-doctors', listPatientDoctors);
router.post('/connect', connectPatientToDoctor);
router.get('/patients', listAssignedPatients);
router.get('/patients/:patientId/reports', getAssignedPatientReport);
export default router;
