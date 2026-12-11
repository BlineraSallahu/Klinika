
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppointmentService, Appointment } from '../../../services/appointment';
import { DoctorService, Doctor } from '../../../services/doctor.service';
import { AuthService } from '../../../services/auth.service';

interface ClinicService {
  id: number;
  name: string;
  description: string;
  price: number;
}

@Component({
  selector: 'app-patient-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './patient-appointments.html',
  styleUrl: './patient-appointments.scss'
})
export class PatientAppointments implements OnInit {

  patientName = '';
  today = new Date().toISOString().split('T')[0];

  doctors: Doctor[] = [];
  services: ClinicService[] = [];
  appointments: Appointment[] = [];

  selectedService = '';
  selectedDoctor = '';
  selectedDate = '';
  selectedTime = '';

  constructor(
    private appointmentService: AppointmentService,
    private doctorService: DoctorService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const user = this.authService.getUser();

    if (user) {
      this.patientName = user.first_name + ' ' + user.last_name;
    }

    this.loadDoctors();
    this.loadServices();
    this.loadAppointments();
  }

  loadDoctors(): void {
    this.doctorService.getDoctors().subscribe({
      next: doctors => this.doctors = doctors,
      error: error => console.error('Gabim gjatë marrjes së doktorëve:', error)
    });
  }

  loadServices(): void {
    // Shërbimet merren nga API
    this.appointmentService.getServices().subscribe({
      next: services => this.services = services,
      error: error => console.error('Gabim gjatë marrjes së shërbimeve:', error)
    });
  }

  loadAppointments(): void {
  this.appointmentService.getAppointments().subscribe({
    next: appointments => {
      console.log('Terminet e marra nga API:', appointments);
      this.appointments = appointments;
      console.log('Terminet në komponent:', this.appointments);
      this.cdr.detectChanges();
    },
    error: error => {
      console.error('Gabim gjatë marrjes së termineve:', error);
    }
  });
}

  bookAppointment(): void {
    if (!this.selectedService || !this.selectedDoctor ||
        !this.selectedDate || !this.selectedTime) {
      alert('Ju lutem plotësoni të gjitha fushat.');
      return;
    }

    const appointmentDate = new Date(this.selectedDate + 'T' + this.selectedTime + ':00');

    this.appointmentService.addAppointment({
      doctor_id: Number(this.selectedDoctor),
      service_id: Number(this.selectedService),
      appointment_date: appointmentDate.toISOString()
    }).subscribe({
      next: () => {
        alert('Termini u caktua me sukses!');
        this.resetForm();
        this.loadAppointments();
      },
      error: error => {
        console.error('Gabim gjatë caktimit të terminit:', error);
        alert(error.error?.message || 'Termini nuk u caktua.');
      }
    });
  }

  cancelAppointment(id: number): void {
    if (confirm('A jeni të sigurt që dëshironi ta anuloni këtë termin?')) {
      this.appointmentService.deleteAppointment(id).subscribe({
        next: () => this.loadAppointments(),
        error: error => {
          console.error('Gabim gjatë anulimit:', error);
          alert('Termini nuk u anulua.');
        }
      });
    }
  }

  resetForm(): void {
    this.selectedService = '';
    this.selectedDoctor = '';
    this.selectedDate = '';
    this.selectedTime = '';
  }
}
