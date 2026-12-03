import { Request, Response } from 'express';
import { PatientService } from '../services/patient.service';

const patientService = new PatientService();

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

    // POST /api/patients
    async addPatient(req: Request, res: Response): Promise<void> {
        try {
            const { emri, mbiemri, telefoni, dataRezervimit } = req.body;
            
            if (!emri || !mbiemri || !dataRezervimit) {
                res.status(400).json({ message: 'Ju lutem plotësoni fushat kryesore' });
                return;
            }

            const newPatient = await patientService.createPatient({ 
                emri, 
                mbiemri, 
                telefoni, 
                dataRezervimit 
            });
            res.status(201).json(newPatient);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gabim gjatë rezervimit' });
        }
    }

    // PUT /api/patients/:id (Për përditësimin e rezervimit)
    async updatePatient(req: Request<{ id: string }>, res: Response): Promise<void> {
        try {
            const updatedPatient = await patientService.updatePatient(req.params.id, req.body);

            if (!updatedPatient) {
                res.status(404).json({ message: 'Pacienti nuk u gjet' });
                return;
            }

            res.status(200).json(updatedPatient);
        } catch (error) {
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

            res.status(200).json({ message: 'Rezervimi u fshi me sukses' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Gabim gjatë fshirjes së pacientit' });
        }
    }
}
