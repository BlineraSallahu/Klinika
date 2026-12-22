
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';

import {
  AppointmentService,
  Appointment,
  ClinicService
} from '../../../services/appointment';

import { DoctorService, Doctor } from '../../../services/doctor.service';
import { PatientService, Patient } from '../../../services/patient.service';
import { AuthService } from '../../../services/auth.service';

interface AppointmentGroup {
  key: string;
  patientId: number;
  doctorId: number;
  date: string;
  patientName: string;
  doctorName: string;
  appointments: Appointment[];
}

@Component({
  selector: 'app-patient-appointments',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    DialogModule,
    SelectModule,
    InputTextModule
  ],
  templateUrl: './patient-appointments.html',
  styleUrl: './patient-appointments.scss'
})
export class PatientAppointments implements OnInit {
  patientName = '';
  role = '';
  today = this.getLocalDate();

  genderOptions = [
    { label: 'Mashkull', value: 'Mashkull' },
    { label: 'Femër', value: 'Femër' }
  ];

  timeOptions = [
    { label: '08:00', value: '08:00' },
    { label: '09:00', value: '09:00' },
    { label: '10:00', value: '10:00' },
    { label: '11:00', value: '11:00' },
    { label: '12:00', value: '12:00' },
    { label: '13:00', value: '13:00' },
    { label: '14:00', value: '14:00' },
    { label: '15:00', value: '15:00' }
  ];

  doctors: Doctor[] = [];
  patients: Patient[] = [];
  services: ClinicService[] = [];
  appointments: Appointment[] = [];

  selectedService = '';
  selectedDoctor = '';
  selectedPatient = '';
  selectedDate = '';
  selectedTime = '';

  isModalOpen = false;
  isSaving = false;

  isPatientFormOpen = false;
  isSavingPatient = false;

  newPatient = {
    emri: '',
    mbiemri: '',
    personal_number: '',
    date_of_birth: '',
    gender: '',
    telefoni: '',
    address: '',
    blood_group: '',
    email: ''
  };

  expandedGroups = new Set<string>();

  constructor(
    private appointmentService: AppointmentService,
    private doctorService: DoctorService,
    private patientService: PatientService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const user = this.authService.getUser();

    if (user) {
      this.patientName = `${user.first_name} ${user.last_name}`;
      this.role = user.role;
    }

    this.loadDoctors();
    this.loadServices();
    this.loadAppointments();

    if (this.isDoctor || this.isAdminOrReceptionist) {
      this.loadPatients();
    }
  }

  get isPatient(): boolean {
    return this.role === 'Pacient' || this.role === 'Patient';
  }

  get isDoctor(): boolean {
    return this.role === 'Doktor' || this.role === 'Doctor';
  }

  get isAdminOrReceptionist(): boolean {
    return [
      'Administrator',
      'Admin',
      'Recepsioniste',
      'Receptionist'
    ].includes(this.role);
  }

  get pageTitle(): string {
    if (this.isDoctor) return 'Terminet e Pacientëve';
    if (this.isAdminOrReceptionist) return 'Menaxhimi i Termineve';
    return 'Terminet e Mia';
  }

  get groupedAppointments(): AppointmentGroup[] {
    const groups = new Map<string, AppointmentGroup>();

    for (const appointment of this.appointments) {
      const date = new Date(appointment.appointment_date)
        .toLocaleDateString('en-CA');

      const key = `${appointment.patient_id}-${appointment.doctor_id}-${date}`;

      if (!groups.has(key)) {
        groups.set(key, {
          key,
          patientId: appointment.patient_id,
          doctorId: appointment.doctor_id,
          date,
          patientName:
            `${appointment.patient_first_name || 'Pacient'} ${appointment.patient_last_name || ''}`.trim(),
          doctorName:
            `Dr. ${appointment.doctor_first_name || ''} ${appointment.doctor_last_name || ''}`.trim(),
          appointments: []
        });
      }

      groups.get(key)!.appointments.push(appointment);
    }

    return Array.from(groups.values()).map(group => ({
      ...group,
      appointments: [...group.appointments].sort(
        (a, b) =>
          new Date(a.appointment_date).getTime() -
          new Date(b.appointment_date).getTime()
      )
    }));
  }

  get totalAppointments(): number {
    return this.appointments.length;
  }

  loadDoctors(): void {
    this.doctorService.getDoctors().subscribe({
      next: doctors => {
        this.doctors = doctors.filter(
          doctor => doctor.user_id !== null &&
            doctor.user_id !== undefined
        );
        this.cdr.detectChanges();
      },
      error: error =>
        console.error('Gabim gjatë marrjes së mjekëve:', error)
    });
  }

  loadPatients(): void {
    this.patientService.getPatients().subscribe({
      next: patients => {
        this.patients = patients;
        this.cdr.detectChanges();
      },
      error: error =>
        console.error('Gabim gjatë marrjes së pacientëve:', error)
    });
  }

  loadServices(): void {
    this.appointmentService.getServices().subscribe({
      next: services => {
        this.services = services;
        this.cdr.detectChanges();
      },
      error: error =>
        console.error('Gabim gjatë marrjes së shërbimeve:', error)
    });
  }

  loadAppointments(): void {
    this.appointmentService.getAppointments().subscribe({
      next: appointments => {
        this.appointments = appointments;
        this.cdr.detectChanges();
      },
      error: error =>
        console.error('Gabim gjatë marrjes së termineve:', error)
    });
  }

  openModal(): void {
    this.resetForm();
    this.isModalOpen = true;
  }

  openPatientForm(): void {
    this.isPatientFormOpen = true;
  }

  closePatientForm(): void {
    if (this.isSavingPatient) return;

    this.isPatientFormOpen = false;
    this.resetPatientForm();
  }

  resetPatientForm(): void {
    this.newPatient = {
      emri: '',
      mbiemri: '',
      personal_number: '',
      date_of_birth: '',
      gender: '',
      telefoni: '',
      address: '',
      blood_group: '',
      email: ''
    };
  }

  savePatient(): void {
    const patient = {
      ...this.newPatient,
      gender: this.newPatient.gender || undefined,
      telefoni: this.newPatient.telefoni || undefined,
      address: this.newPatient.address || undefined,
      blood_group: this.newPatient.blood_group || undefined,
      email: this.newPatient.email || undefined
    };

    if (
      !patient.emri.trim() ||
      !patient.mbiemri.trim() ||
      !patient.personal_number.trim() ||
      !patient.date_of_birth
    ) {
      alert('Ju lutem plotësoni të gjitha fushat e detyrueshme.');
      return;
    }

    this.isSavingPatient = true;

    this.patientService.addPatient(patient).subscribe({
      next: createdPatient => {
        this.isSavingPatient = false;
        this.isPatientFormOpen = false;
        this.loadPatients();

        if (createdPatient.id) {
          this.selectedPatient = String(createdPatient.id);
        }

        this.resetPatientForm();
        alert('Pacienti u regjistrua me sukses!');
        this.cdr.detectChanges();
      },
      error: error => {
        this.isSavingPatient = false;
        console.error(
          'Gabim gjatë regjistrimit të pacientit:',
          error
        );
        alert(error.error?.message || 'Pacienti nuk u regjistrua.');
        this.cdr.detectChanges();
      }
    });
  }

  closeModal(): void {
    if (this.isSaving) return;

    this.isModalOpen = false;
    this.resetForm();
  }

  toggleGroup(key: string): void {
    if (this.expandedGroups.has(key)) {
      this.expandedGroups.delete(key);
    } else {
      this.expandedGroups.add(key);
    }
  }

  isGroupExpanded(key: string): boolean {
    return this.expandedGroups.has(key);
  }

  bookAppointment(): void {
    if (
      !this.selectedService ||
      !this.selectedDate ||
      !this.selectedTime
    ) {
      alert('Ju lutem plotësoni të gjitha fushat.');
      return;
    }

    if (
      (this.isPatient || this.isAdminOrReceptionist) &&
      !this.selectedDoctor
    ) {
      alert('Ju lutem zgjidhni mjekun.');
      return;
    }

    if (
      (this.isDoctor || this.isAdminOrReceptionist) &&
      !this.selectedPatient
    ) {
      alert('Ju lutem zgjidhni pacientin.');
      return;
    }

    const appointmentDate = new Date(
      `${this.selectedDate}T${this.selectedTime}:00`
    );

    if (Number.isNaN(appointmentDate.getTime())) {
      alert('Data ose ora nuk është valide.');
      return;
    }

    const data: {
      patient_id?: number;
      doctor_id?: number;
      appointment_date: string;
      service_id: number;
    } = {
      appointment_date: appointmentDate.toISOString(),
      service_id: Number(this.selectedService)
    };

    if (this.isPatient || this.isAdminOrReceptionist) {
      data.doctor_id = Number(this.selectedDoctor);
    }

    if (this.isDoctor || this.isAdminOrReceptionist) {
      data.patient_id = Number(this.selectedPatient);
    }

    this.isSaving = true;

    this.appointmentService.addAppointment(data).subscribe({
      next: () => {
        alert('Termini u caktua me sukses!');
        this.isSaving = false;
        this.isModalOpen = false;
        this.resetForm();
        this.loadAppointments();
      },
      error: error => {
        console.error(
          'Gabim gjatë caktimit të terminit:',
          error
        );
        this.isSaving = false;
        alert(
          error.error?.message ||
          'Termini nuk u caktua. Ju lutem provoni përsëri.'
        );
        this.cdr.detectChanges();
      }
    });
  }

  cancelAppointment(id: number): void {
    if (
      !confirm(
        'A jeni të sigurt që dëshironi ta anuloni këtë termin?'
      )
    ) {
      return;
    }

    this.appointmentService.deleteAppointment(id).subscribe({
      next: () => {
        alert('Termini u anulua me sukses.');
        this.loadAppointments();
      },
      error: error => {
        console.error('Gabim gjatë anulimit:', error);
        alert(error.error?.message || 'Termini nuk u anulua.');
      }
    });
  }

  canCancel(): boolean {
    return this.isPatient || this.isAdminOrReceptionist;
  }

  resetForm(): void {
    this.selectedService = '';
    this.selectedDoctor = '';
    this.selectedPatient = '';
    this.selectedDate = '';
    this.selectedTime = '';
  }

  private getLocalDate(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }
}
