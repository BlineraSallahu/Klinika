
import { Router } from 'express';
import { AppointmentController } from '../controllers/appointmentController';
import { verifyToken } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';

const router = Router();
const appointmentController = new AppointmentController();

router.get('/', verifyToken, appointmentController.getAppointments);
router.get('/:id', verifyToken, appointmentController.getAppointment);

router.post(
    '/',
    verifyToken,
    authorizeRoles('Administrator', 'Recepsioniste', 'Doktor', 'Pacient'),
    authorizeRoles('Administrator', 'Recepsioniste', 'Doktor', 'Pacient'),
    appointmentController.addAppointment
);

router.put(
    '/:id',
    verifyToken,
    authorizeRoles('Administrator', 'Recepsioniste', 'Doktor'),
    authorizeRoles('Administrator', 'Recepsioniste', 'Doktor'),
    appointmentController.updateAppointment
);

router.delete(
    '/:id',
    verifyToken,
    authorizeRoles('Administrator', 'Recepsioniste', 'Pacient'),
    authorizeRoles('Administrator', 'Recepsioniste', 'Pacient'),
    appointmentController.deleteAppointment
);

export default router;

