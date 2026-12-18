
import { Router } from 'express';
import { AppointmentController } from '../controllers/appointmentController';
import { verifyToken } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';

const router = Router();
const appointmentController = new AppointmentController();

// Shikimi i termineve bëhet sipas rolit dhe përdoruesit të kyçur.
router.get(
    '/',
    verifyToken,
    authorizeRoles('Administrator', 'Recepsioniste', 'Doktor', 'Pacient'),
    appointmentController.getAppointments
);

// Shikimi i një termini të caktuar.
router.get(
    '/:id',
    verifyToken,
    authorizeRoles('Administrator', 'Recepsioniste', 'Doktor', 'Pacient'),
    appointmentController.getAppointment
);

// Caktimi i termineve.
router.post(
    '/',
    verifyToken,
    authorizeRoles('Administrator', 'Recepsioniste', 'Doktor', 'Pacient'),
    appointmentController.addAppointment
);

// Përditësimi i termineve.
router.put(
    '/:id',
    verifyToken,
    authorizeRoles('Administrator', 'Recepsioniste', 'Doktor'),
    appointmentController.updateAppointment
);

// Anulimi i termineve.
router.delete(
    '/:id',
    verifyToken,
    authorizeRoles('Administrator', 'Recepsioniste', 'Pacient'),
    appointmentController.deleteAppointment
);

export default router;
