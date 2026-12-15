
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
    authorizeRoles('Admin', 'Receptionist', 'Doctor', 'Patient'),
    appointmentController.addAppointment
);

router.put(
    '/:id',
    verifyToken,
    authorizeRoles('Admin', 'Receptionist', 'Doctor'),
    appointmentController.updateAppointment
);

router.delete(
    '/:id',
    verifyToken,
    authorizeRoles('Admin', 'Receptionist', 'Patient'),
    appointmentController.deleteAppointment
);

export default router;
