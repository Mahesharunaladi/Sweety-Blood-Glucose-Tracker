import { Router } from 'express';
import { createReading, deleteReading, listReadings, updateReading } from '../controllers/readingsController.js';
const router = Router();
router.get('/', listReadings);
router.post('/', createReading);
router.put('/:id', updateReading);
router.delete('/:id', deleteReading);
export default router;
