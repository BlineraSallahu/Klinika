
import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { AppointmentService } from '../services/appointment.service';
import { AppointmentInput } from '../models/appointment.model';

const appointmentService = new AppointmentService();

export class AppointmentController {

    // Merr terminet sipas rolit të përdoruesit.
    getAppointments = async (req: AuthRequest, res: Response) => {
        try {
            const userId = req.user?.userId;
            const role = req.user?.role;

            if (!userId) {
                res.status(401).json({ message: 'Duhet të kyçeni.' });
                return;
            }

            const appointments = await appointmentService.getAllAppointments(
                userId,
                role
            );

            res.status(200).json(appointments);
        } catch (error) {
            console.error('Gabim gjatë marrjes së termineve:', error);
            res.status(500).json({
                message: 'Gabim gjatë marrjes së termineve.'
            });
        }
    };

    // Merr një termin sipas ID-së.
    getAppointment = async (req: AuthRequest, res: Response) => {
        try {
            const id = Number(req.params.id);
            const userId = req.user?.userId;
            const role = req.user?.role;

            if (!Number.isInteger(id) || id <= 0) {
                res.status(400).json({ message: 'ID e pavlefshme.' });
                return;
            }

            if (!userId) {
                res.status(401).json({ message: 'Duhet të kyçeni.' });
                return;
            }

            const appointment = await appointmentService.getAppointmentById(
                id,
                userId,
                role
            );

            if (!appointment) {
                res.status(404).json({
                    message: 'Termini nuk u gjet.'
                });
                return;
            }

            res.status(200).json(appointment);
        } catch (error) {
            console.error('Gabim gjatë marrjes së terminit:', error);
            res.status(500).json({
                message: 'Gabim gjatë marrjes së terminit.'
            });
        }
    };

    // Krijon termin sipas rolit.
    addAppointment = async (req: AuthRequest, res: Response) => {
        try {
            const userId = req.user?.userId;
            const role = req.user?.role;

            if (!userId) {
                res.status(401).json({ message: 'Duhet të kyçeni.' });
                return;
            }

            const {
                patient_id,
                doctor_id,
                appointment_date,
                service_id,
                reason
            } = req.body;

            if (!appointment_date) {
                res.status(400).json({
                    message: 'Data dhe ora e terminit janë të detyrueshme.'
                });
                return;
            }

            const appointment =
                await appointmentService.createAppointmentForUser(
                    userId,
                    role || '',
                    {
                        patient_id,
                        doctor_id,
                        appointment_date,
                        service_id,
                        reason
                    }
                );

            res.status(201).json({
                message: 'Termini u caktua me sukses.',
                appointment
            });
        } catch (error: any) {
            console.error('Gabim gjatë caktimit të terminit:', error);

            if (error.message === 'SLOT_TAKEN') {
                res.status(409).json({
                    message: 'Ky orar është i zënë për këtë mjek. Ju lutem zgjidhni një orar tjetër.'
                });
                return;
            }

            if (error.message === 'ROLE_NOT_ALLOWED') {
                res.status(403).json({
                    message: 'Nuk keni të drejtë të caktoni termin.'
                });
                return;
            }

            if (
                error.message === 'PATIENT_PROFILE_NOT_FOUND' ||
                error.message === 'PATIENT_NOT_FOUND'
            ) {
                res.status(404).json({
                    message: 'Profili i pacientit nuk u gjet.'
                });
                return;
            }

            if (error.message === 'DOCTOR_NOT_FOUND') {
                res.status(404).json({
                    message: 'Mjeku i zgjedhur nuk u gjet.'
                });
                return;
            }

            if (error.message === 'MISSING_APPOINTMENT_DATA') {
                res.status(400).json({
                    message: 'Ju lutem plotësoni të dhënat e nevojshme.'
                });
                return;
            }

            res.status(500).json({
                message: 'Termini nuk u caktua për shkak të një gabimi në server.'
            });
        }
    };

    // Përditëson termin.
    updateAppointment = async (req: AuthRequest, res: Response) => {
        try {
            const id = Number(req.params.id);
            const userId = req.user?.userId;
            const role = req.user?.role;

            if (!Number.isInteger(id) || id <= 0) {
                res.status(400).json({ message: 'ID e pavlefshme.' });
                return;
            }

            if (!userId) {
                res.status(401).json({ message: 'Duhet të kyçeni.' });
                return;
            }

            const data = req.body as AppointmentInput;

            const appointment = await appointmentService.updateAppointment(
                id,
                data,
                userId,
                role
            );

            if (!appointment) {
                res.status(404).json({
                    message: 'Termini nuk u gjet ose nuk keni qasje në të.'
                });
                return;
            }

            res.status(200).json({
                message: 'Termini u përditësua me sukses.',
                appointment
            });
        } catch (error: any) {
            console.error('Gabim gjatë përditësimit të terminit:', error);

            if (error.message === 'SLOT_TAKEN') {
                res.status(409).json({
                    message: 'Ky orar është i zënë për këtë mjek.'
                });
                return;
            }

            if (error.message === 'ROLE_NOT_ALLOWED') {
                res.status(403).json({
                    message: 'Nuk keni të drejtë ta përditësoni këtë termin.'
                });
                return;
            }

            if (error.message === 'DOCTOR_NOT_FOUND') {
                res.status(404).json({
                    message: 'Mjeku nuk u gjet.'
                });
                return;
            }

            if (error.message === 'MISSING_APPOINTMENT_DATA') {
                res.status(400).json({
                    message: 'Të dhënat e terminit nuk janë të plota.'
                });
                return;
            }

            res.status(500).json({
                message: 'Gabim gjatë përditësimit të terminit.'
            });
        }
    };

    // Anulon/fshin termin.
    deleteAppointment = async (req: AuthRequest, res: Response) => {
        try {
           const id = Number(req.params.id);
           const userId = req.user?.userId;

        if (!userId) {
           res.status(401).json({ message: 'Duhet të kyçeni.' });
           return;
        }

        if (!Number.isInteger(id) || id <= 0) {
           res.status(400).json({ message: 'ID e pavlefshme.' });
           return;
        }

           const appointment = await appointmentService.deleteAppointment(
             id,
             userId,
             req.user?.role
           );

            if (!appointment) {
                res.status(404).json({
                    message: 'Termini nuk u gjet ose nuk keni të drejtë ta anuloni.'
                });
                return;
            }

            res.status(200).json({
                message: 'Termini u anulua me sukses.'
            });
        } catch (error) {
            console.error('Gabim gjatë anulimit të terminit:', error);
            res.status(500).json({
                message: 'Gabim gjatë anulimit të terminit.'
            });
        }
    };
}

export default new AppointmentController();
