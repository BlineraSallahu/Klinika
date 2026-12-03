import { Patient } from '../models/patient.model';

export class PatientService {
    private patients: Patient[] = [];

    // Merr të gjithë pacientët
    getAllPatients(): Patient[] {
        return this.patients;
    }

    // Shto një pacient të ri
    createPatient(patientData: Omit<Patient, 'id'>): Patient {
        const newPatient: Patient = {
            id: Math.random().toString(36).substring(2, 11),
            ...patientData
        };
        this.patients.push(newPatient);
        return newPatient;
    }

    // Përditëso një pacient sipas ID-së
    updatePatient(id: string, updatedData: Partial<Omit<Patient, 'id'>>): Patient | null {
        const index = this.patients.findIndex((patient) => patient.id === id);
        if (index === -1) {
            return null;
        }
        this.patients[index] = { ...this.patients[index], ...updatedData };
        return this.patients[index];
    }

    // Fshi një pacient sipas ID-së; kthen false nëse pacienti nuk ekziston
    deletePatient(id: string): boolean {
        const index = this.patients.findIndex((patient) => patient.id === id);
        if (index === -1) {
            return false;
        }
        this.patients.splice(index, 1);
        return true;
    }
}
