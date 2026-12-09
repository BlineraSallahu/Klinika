import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Perputhet me pergjigjen e backend-it (GET /api/patients)
export interface Patient {
  id?: number;
  user_id?: number | null;
  emri: string;
  mbiemri: string;
  email?: string;
  telefoni?: string | null;
  personal_number: string;
  date_of_birth: string; // YYYY-MM-DD
  gender?: string | null;
  address?: string | null;
  blood_group?: string | null;
  created_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PatientService {

  private apiUrl = '/api/patients';

  constructor(private http: HttpClient) {}

  // Merr te gjithe pacientet
  getPatients(): Observable<Patient[]> {
    return this.http.get<Patient[]>(this.apiUrl);
  }

  getPatient(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.apiUrl}/${id}`);
  }

  // Shto nje pacient te ri
  addPatient(patient: Patient): Observable<Patient> {
    return this.http.post<Patient>(this.apiUrl, patient);
  }

  // Perditeso nje pacient
  updatePatient(id: number, patient: Partial<Patient>): Observable<Patient> {
    return this.http.put<Patient>(`${this.apiUrl}/${id}`, patient);
  }

  // Fshi nje pacient
  deletePatient(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
