import { Router } from 'express';
import { PatientController } from '../controllers/patientController';
import { verifyToken } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';

const router = Router();
const patientController = new PatientController();

// Kërkon që përdoruesi të jetë i kyçur (të ketë JWT Token)
router.get('/', verifyToken, patientController.getPatients);
router.get('/:id', verifyToken, patientController.getPatient);
router.post('/', verifyToken, authorizeRoles('Administrator', 'Recepsioniste', 'Doktor'), patientController.addPatient);
router.put('/:id', verifyToken, authorizeRoles('Administrator', 'Recepsioniste'), patientController.updatePatient);
router.delete('/:id', verifyToken, authorizeRoles('Administrator', 'Recepsioniste'), patientController.deletePatient);

export default router;

