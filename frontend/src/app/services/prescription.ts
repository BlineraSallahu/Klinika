
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Prescription {
  id: number;
  patient_id: number;
  doctor_id: number | null;
  patient: string;
  medicine: string;
  dosage: string | null;
  medication_details: string;
  instructions: string | null;
  issued_date: string;
  doctor_first_name?: string;
  doctor_last_name?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PrescriptionService {
  private apiUrl = '/api/prescriptions';

  constructor(private http: HttpClient) {}

  getPrescriptions(): Observable<Prescription[]> {
    return this.http.get<Prescription[]>(this.apiUrl);
  }

  addPrescription(prescription: Partial<Prescription>): Observable<any> {
    return this.http.post(this.apiUrl, prescription);
  }

  deletePrescription(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
