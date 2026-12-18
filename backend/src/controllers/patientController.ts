import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { PatientService } from '../services/patient.service';

const patientService = new PatientService();

const isUniqueViolation = (error: unknown) =>
    typeof error === 'object' &&
    error !== null &&
    (error as { code?: string }).code === '23505';

export class PatientController {
    // GET /api/patients
    async getPatients(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.user?.userId;
            const role = req.user?.role?.toLowerCase();

            if (!userId || !role) {
                res.status(401).json({
                    message: 'Përdoruesi nuk është i autentikuar.'
                });
                return;
            }

            if (role === 'doctor' || role === 'doktor') {
                const patients = await patientService.getPatientsForDoctor(userId);
                res.status(200).json(patients);
                return;
            }

            if (role === 'patient' || role === 'pacient') {
                const patient = await patientService.getPatientByUserId(userId);
                res.status(200).json(patient ? [patient] : []);
                return;
            }

            if (
                role === 'admin' ||
                role === 'administrator' ||
                role === 'receptionist' ||
                role === 'recepsioniste'
            ) {
                const patients = await patientService.getAllPatients();
                res.status(200).json(patients);
                return;
            }

            res.status(403).json({
                message: 'Nuk keni leje për të parë pacientët.'
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Gabim gjatë marrjes së pacientëve.'
            });
        }
    }

   // GET /api/patients/:id
async getPatient(req: AuthRequest, res: Response): Promise<void> {
    try {
        const userId = req.user?.userId;
        const role = req.user?.role?.toLowerCase();

        if (!userId || !role) {
            res.status(401).json({ message: 'Nuk jeni të kyçur.' });
            return;
        }

        const patientId = Array.isArray(req.params.id)
         ? req.params.id[0]
         : req.params.id;

        if (role === 'doctor' || role === 'doktor') {
            const patients = await patientService.getPatientsForDoctor(userId);
            const patient = patients.find(p => String(p.id) === patientId);

            if (!patient) {
                res.status(404).json({ message: 'Pacienti nuk u gjet.' });
                return;
            }

            res.status(200).json(patient);
            return;
        }

        if (role === 'patient' || role === 'pacient') {
            const patient = await patientService.getPatientByUserId(userId);

            if (!patient || String(patient.id) !== patientId) {
                res.status(404).json({ message: 'Pacienti nuk u gjet.' });
                return;
            }

            res.status(200).json(patient);
            return;
        }

        if (
            role === 'admin' ||
            role === 'administrator' ||
            role === 'receptionist' ||
            role === 'recepsioniste'
        ) {
            const patient = await patientService.getPatientById(patientId);

            if (!patient) {
                res.status(404).json({ message: 'Pacienti nuk u gjet.' });
                return;
            }

            res.status(200).json(patient);
            return;
        }

        res.status(403).json({ message: 'Nuk keni leje për këtë veprim.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Gabim gjatë marrjes së pacientit.'
        });
    }
}

    // POST /api/patients
    async addPatient(req: Request, res: Response): Promise<void> {
        try {
            const {
                emri,
                mbiemri,
                email,
                telefoni,
                personal_number,
                date_of_birth,
                gender,
                address,
                blood_group
            } = req.body;

            if (!emri || !mbiemri || !personal_number || !date_of_birth) {
                res.status(400).json({
                    message: 'Ju lutem plotësoni fushat kryesore: emri, mbiemri, numri personal dhe datëlindja.'
                });
                return;
            }

            const newPatient = await patientService.createPatient({
                emri,
                mbiemri,
                email,
                telefoni,
                personal_number,
                date_of_birth,
                gender,
                address,
                blood_group
            });

            res.status(201).json(newPatient);
        } catch (error) {
            if (isUniqueViolation(error)) {
                res.status(409).json({
                    message: 'Ekziston tashmë një pacient me këtë email ose numër personal.'
                });
                return;
            }

            console.error(error);
            res.status(500).json({
                message: 'Gabim gjatë shtimit të pacientit.'
            });
        }
    }

    // PUT /api/patients/:id
    async updatePatient(
        req: Request<{ id: string }>,
        res: Response
    ): Promise<void> {
        try {
            const updatedPatient = await patientService.updatePatient(
                req.params.id,
                req.body
            );

            if (!updatedPatient) {
                res.status(404).json({ message: 'Pacienti nuk u gjet.' });
                return;
            }

            res.status(200).json(updatedPatient);
        } catch (error) {
            if (isUniqueViolation(error)) {
                res.status(409).json({
                    message: 'Ekziston tashmë një pacient me këtë email ose numër personal.'
                });
                return;
            }

            console.error(error);
            res.status(500).json({
                message: 'Gabim gjatë përditësimit të pacientit.'
            });
        }
    }

    // DELETE /api/patients/:id
    async deletePatient(
        req: Request<{ id: string }>,
        res: Response
    ): Promise<void> {
        try {
            const deleted = await patientService.deletePatient(req.params.id);

            if (!deleted) {
                res.status(404).json({ message: 'Pacienti nuk u gjet.' });
                return;
            }

            res.status(200).json({
                message: 'Pacienti u fshi me sukses.'
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Gabim gjatë fshirjes së pacientit.'
            });
        }
    }
}
