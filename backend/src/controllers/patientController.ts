import { Request, Response } from 'express';
import { PatientService } from '../services/patient.service';

const patientService = new PatientService();

// Kodi 23505 i PostgreSQL = shkelje e UNIQUE (email ose numer personal ekziston)
const isUniqueViolation = (error: unknown) =>
    typeof error === 'object' && error !== null && (error as { code?: string }).code === '23505';

export class PatientController {
    // GET /api/patients
    async getPatients(req: Request, res: Response): Promise<void> {
        try {
            const patients = await patientService.getAllPatients();
            res.status(200).json(patients);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gabim gjatë marrjes së pacientëve' });
        }
    }

    // GET /api/patients/:id
    async getPatient(req: Request<{ id: string }>, res: Response): Promise<void> {
        try {
            const patient = await patientService.getPatientById(req.params.id);
            if (!patient) {
                res.status(404).json({ message: 'Pacienti nuk u gjet' });
                return;
            }
            res.status(200).json(patient);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gabim gjatë marrjes së pacientit' });
        }
    }

    // POST /api/patients
    async addPatient(req: Request, res: Response): Promise<void> {
        try {
            const { emri, mbiemri, email, telefoni, personal_number, date_of_birth, gender, address, blood_group } = req.body;

            if (!emri || !mbiemri || !personal_number || !date_of_birth) {
                res.status(400).json({
                    message: 'Ju lutem plotësoni fushat kryesore (emri, mbiemri, numri personal, datëlindja)'
                });
                return;
            }

            const newPatient = await patientService.createPatient({
                emri, mbiemri, email, telefoni, personal_number, date_of_birth, gender, address, blood_group
            });
            res.status(201).json(newPatient);
        } catch (error) {
            if (isUniqueViolation(error)) {
                res.status(409).json({ message: 'Ekziston tashmë një pacient me këtë email ose numër personal' });
                return;
            }
            console.error(error);
            res.status(500).json({ message: 'Gabim gjatë shtimit të pacientit' });
        }
    }

    // PUT /api/patients/:id
    async updatePatient(req: Request<{ id: string }>, res: Response): Promise<void> {
        try {
            const updatedPatient = await patientService.updatePatient(req.params.id, req.body);

            if (!updatedPatient) {
                res.status(404).json({ message: 'Pacienti nuk u gjet' });
                return;
            }

            res.status(200).json(updatedPatient);
        } catch (error) {
            if (isUniqueViolation(error)) {
                res.status(409).json({ message: 'Ekziston tashmë një pacient me këtë email ose numër personal' });
                return;
            }
            console.error(error);
            res.status(500).json({ message: 'Gabim gjatë përditësimit' });
        }
    }

    // DELETE /api/patients/:id
    async deletePatient(req: Request<{ id: string }>, res: Response): Promise<void> {
        try {
            const deleted = await patientService.deletePatient(req.params.id);

            if (!deleted) {
                res.status(404).json({ message: 'Pacienti nuk u gjet' });
                return;
            }

            res.status(200).json({ message: 'Pacienti u fshi me sukses' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gabim gjatë fshirjes së pacientit' });
        }
    }
}
