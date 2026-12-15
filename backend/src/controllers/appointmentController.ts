
import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { AppointmentService } from '../services/appointment.service';
import { AppointmentInput } from '../models/appointment.model';

const appointmentService = new AppointmentService();

export class AppointmentController {

    // Merr te gjitha terminet
    getAppointments = async (req: AuthRequest, res: Response) => {
        try {
            const appointments = await appointmentService.getAllAppointments();
            res.status(200).json(appointments);
        } catch (error) {
            console.error('Gabim gjate marrjes se termineve:', error);
            res.status(500).json({ message: 'Gabim gjate marrjes se termineve.' });
        }
    };

    // Merr nje termin sipas ID-se
    getAppointment = async (req: AuthRequest, res: Response) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                res.status(400).json({ message: 'ID e pavlefshme.' });
                return;
            }

            const appointment = await appointmentService.getAppointmentById(id);

            if (!appointment) {
                res.status(404).json({ message: 'Termini nuk u gjet.' });
                return;
            }

            res.status(200).json(appointment);
        } catch (error) {
            console.error('Gabim gjate marrjes se terminit:', error);
            res.status(500).json({ message: 'Gabim gjate marrjes se terminit.' });
        }
    };

    // Shton nje termin
    addAppointment = async (req: AuthRequest, res: Response) => {
        try {
            const userId = req.user?.userId;

            if (!userId) {
                res.status(401).json({ message: 'Duhet te kyçeni.' });
                return;
            }

            const { doctor_id, appointment_date, service_id, reason } = req.body;

            if (!doctor_id || !appointment_date) {
                res.status(400).json({
                    message: 'Doktori dhe data e terminit jane te detyrueshme.'
                });
                return;
            }

            const appointment = await appointmentService.createAppointmentForUser(
                userId,
                { doctor_id, appointment_date, service_id, reason }
            );

            res.status(201).json({
                message: 'Termini u shtua me sukses.',
                appointment
            });
        } catch (error) {
            console.error('Gabim gjate shtimit te terminit:', error);
            res.status(500).json({ message: 'Gabim gjate shtimit te terminit.' });
        }
    };

    // Perditeson nje termin
    updateAppointment = async (req: AuthRequest, res: Response) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                res.status(400).json({ message: 'ID e pavlefshme.' });
                return;
            }

            const data = req.body as AppointmentInput;
            const appointment = await appointmentService.updateAppointment(id, data);

            if (!appointment) {
                res.status(404).json({ message: 'Termini nuk u gjet.' });
                return;
            }

            res.status(200).json({
                message: 'Termini u perditesua me sukses.',
                appointment
            });
        } catch (error) {
            console.error('Gabim gjate perditesimit te terminit:', error);
            res.status(500).json({ message: 'Gabim gjate perditesimit te terminit.' });
        }
    };

    // Fshin nje termin
    deleteAppointment = async (req: AuthRequest, res: Response) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                res.status(400).json({ message: 'ID e pavlefshme.' });
                return;
            }

            const appointment = await appointmentService.deleteAppointment(
                id,
                req.user?.userId,
                req.user?.role
            );

            if (!appointment) {
                res.status(404).json({ message: 'Termini nuk u gjet.' });
                return;
            }

            res.status(200).json({ message: 'Termini u fshi me sukses.' });
        } catch (error) {
            console.error('Gabim gjate fshirjes se terminit:', error);
            res.status(500).json({ message: 'Gabim gjate fshirjes se terminit.' });
        }
    };
}

export default new AppointmentController();
