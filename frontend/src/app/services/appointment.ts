
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Appointment {
  id: number;
  patient_id: number;
  doctor_id: number;
  appointment_date: string;
  status: string;
  reason?: string | null;
  service_id?: number | null;
  patient_first_name?: string;
  patient_last_name?: string;
  doctor_first_name?: string;
  doctor_last_name?: string;
  service_name?: string;
}

export interface AppointmentInput {
  patient_id?: number;
  doctor_id?: number;
  appointment_date: string;
  reason?: string;
  service_id?: number | null;
}

export interface ClinicService {
  id: number;
  name: string;
  description: string;
  price: number;
}

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private apiUrl = '/api/appointments';

  constructor(private http: HttpClient) {}

  getAppointments(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(this.apiUrl);
  }

  getServices(): Observable<ClinicService[]> {
    return this.http.get<ClinicService[]>('/api/services');
  }

  addAppointment(data: AppointmentInput): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  deleteAppointment(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
