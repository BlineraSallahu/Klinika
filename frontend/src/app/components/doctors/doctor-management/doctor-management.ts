
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';

import { DoctorService, Doctor } from '../../../services/doctor.service';

interface DoctorForm {
  id?: number;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone: string;
  specialization: string;
  license_number: string;
}

@Component({
  selector: 'app-doctor-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    TableModule
  ],
  templateUrl: './doctor-management.html',
  styleUrl: './doctor-management.scss'
})
export class DoctorManagement implements OnInit {
  doctors: Doctor[] = [];
  searchText = '';
  loading = false;
  errorMessage = '';
  showForm = false;
  editingId: number | null = null;

  newDoctor: DoctorForm = this.emptyDoctor();

  constructor(
    private doctorService: DoctorService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDoctors();
  }

  emptyDoctor(): DoctorForm {
    return {
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      phone: '',
      specialization: '',
      license_number: ''
    };
  }

  loadDoctors(): void {
    this.loading = true;
    this.errorMessage = '';

    this.doctorService.getDoctors().subscribe({
      next: data => {
        this.doctors = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        console.error('Gabim gjatë marrjes së mjekëve:', error);
        this.errorMessage = error.status === 403
          ? 'Nuk keni leje për të parë mjekët.'
          : 'Nuk u arrit të merren mjekët nga databaza.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredDoctors(): Doctor[] {
    const search = this.searchText.toLowerCase().trim();

    return this.doctors.filter(doctor =>
      `${doctor.first_name} ${doctor.last_name}`.toLowerCase().includes(search) ||
      (doctor.email || '').toLowerCase().includes(search) ||
      (doctor.specialization || '').toLowerCase().includes(search) ||
      (doctor.license_number || '').toLowerCase().includes(search)
    );
  }

  get specializationCount(): number {
    return new Set(
      this.doctors
        .map(doctor => doctor.specialization.trim().toLowerCase())
        .filter(value => value !== '')
    ).size;
  }

  openAddForm(): void {
    this.newDoctor = this.emptyDoctor();
    this.editingId = null;
    this.showForm = true;
  }

  editDoctor(doctor: Doctor): void {
    this.newDoctor = {
      id: doctor.id,
      first_name: doctor.first_name,
      last_name: doctor.last_name,
      email: doctor.email,
      password: '',
      phone: doctor.phone || '',
      specialization: doctor.specialization,
      license_number: doctor.license_number
    };

    this.editingId = doctor.id;
    this.showForm = true;
  }

  saveDoctor(): void {
    const doctor = this.newDoctor;

    if (
      !doctor.first_name.trim() ||
      !doctor.last_name.trim() ||
      !doctor.email.trim() ||
      !doctor.specialization.trim() ||
      !doctor.license_number.trim()
    ) {
      alert('Ju lutem plotësoni të gjitha fushat kryesore.');
      return;
    }

    if (this.editingId === null && doctor.password.length < 8) {
      alert('Fjalëkalimi duhet të ketë së paku 8 karaktere.');
      return;
    }

    const isEditing = this.editingId !== null;

    const request = this.editingId !== null
      ? this.doctorService.updateDoctor(this.editingId, doctor)
      : this.doctorService.addDoctor(doctor);

    request.subscribe({
      next: () => {
        this.closeForm();
        this.loadDoctors();
        alert(!isEditing
          ? 'Mjeku u shtua me sukses!'
          : 'Të dhënat e mjekut u përditësuan me sukses!');
      },
      error: error => {
        console.error('Gabim gjatë ruajtjes së mjekut:', error);
        alert(error.error?.message || 'Ndodhi një gabim gjatë ruajtjes së mjekut.');
      }
    });
  }

  deleteDoctor(id: number): void {
    const confirmed = confirm(
      'A jeni të sigurt që dëshironi ta fshini këtë mjek?'
    );

    if (!confirmed) {
      return;
    }

    this.doctorService.deleteDoctor(id).subscribe({
      next: () => {
        this.loadDoctors();
        alert('Mjeku u fshi me sukses!');
      },
      error: error => {
        console.error('Gabim gjatë fshirjes së mjekut:', error);
        alert(error.error?.message || 'Fshirja e mjekut dështoi.');
      }
    });
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.newDoctor = this.emptyDoctor();
  }
}
