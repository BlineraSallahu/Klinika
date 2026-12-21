
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';

import { PatientService, Patient } from '../../../services/patient.service';

@Component({
  selector: 'app-patient-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    TableModule,
    DialogModule,
    InputTextModule,
    SelectModule
  ],
  templateUrl: './patient-management.html',
  styleUrl: './patient-management.scss'
})
export class PatientManagement implements OnInit {

  patients: Patient[] = [];
  searchText = '';
  loading = false;
  errorMessage = '';

  showForm = false;
  editingId: number | null = null;

  genderOptions = [
    { label: 'Mashkull', value: 'Mashkull' },
    { label: 'Femër', value: 'Femër' }
  ];

  bloodGroupOptions = [
    { label: 'A+', value: 'A+' },
    { label: 'A-', value: 'A-' },
    { label: 'B+', value: 'B+' },
    { label: 'B-', value: 'B-' },
    { label: 'AB+', value: 'AB+' },
    { label: 'AB-', value: 'AB-' },
    { label: 'O+', value: 'O+' },
    { label: 'O-', value: 'O-' }
  ];

  newPatient: Patient = this.emptyPatient();

  constructor(
    private patientService: PatientService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  emptyPatient(): Patient {
    return {
      emri: '',
      mbiemri: '',
      email: '',
      telefoni: '',
      personal_number: '',
      date_of_birth: '',
      gender: '',
      address: '',
      blood_group: ''
    };
  }

  loadPatients(): void {
    this.loading = true;
    this.errorMessage = '';

    this.patientService.getPatients().subscribe({
      next: (data) => {
        console.log('Pacientët e marrë nga databaza:', data);
        this.patients = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Gabim gjatë marrjes së pacientëve:', error);

        this.errorMessage = error.error?.message ||
          'Nuk u arrit marrja e pacientëve.';

        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredPatients(): Patient[] {
    const search = this.searchText.toLowerCase().trim();

    return this.patients.filter(patient =>
      `${patient.emri} ${patient.mbiemri}`.toLowerCase().includes(search) ||
      (patient.email || '').toLowerCase().includes(search) ||
      patient.personal_number.toLowerCase().includes(search)
    );
  }

  openAddForm(): void {
    this.newPatient = this.emptyPatient();
    this.editingId = null;
    this.showForm = true;
  }

  editPatient(patient: Patient): void {
    this.newPatient = { ...patient };
    this.editingId = patient.id!;
    this.showForm = true;
  }

  savePatient(): void {
    if (
      !this.newPatient.emri.trim() ||
      !this.newPatient.mbiemri.trim() ||
      !this.newPatient.personal_number.trim() ||
      !this.newPatient.date_of_birth
    ) {
      alert('Ju lutem plotësoni fushat kryesore.');
      return;
    }

    const request = this.editingId !== null
      ? this.patientService.updatePatient(this.editingId, this.newPatient)
      : this.patientService.addPatient(this.newPatient);

    request.subscribe({
      next: () => {
        this.closeForm();
        this.loadPatients();
      },
      error: (error) => {
        alert(error.error?.message || 'Ndodhi një gabim gjatë ruajtjes.');
      }
    });
  }

  deletePatient(id: number): void {
    const confirmed = confirm(
      'A jeni të sigurt që dëshironi ta fshini këtë pacient? Ky veprim fshin edhe llogarinë e tij.'
    );

    if (!confirmed) {
      return;
    }

    this.patientService.deletePatient(id).subscribe({
      next: () => this.loadPatients(),
      error: (error) => {
        alert(error.error?.message || 'Fshirja e pacientit dështoi.');
      }
    });
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.newPatient = this.emptyPatient();
  }
}
