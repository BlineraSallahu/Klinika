
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';

import {
  PrescriptionService,
  Prescription
} from '../../../services/prescription';

@Component({
  selector: 'app-doctor-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    SelectModule
  ],
  templateUrl: './doctor-dashboard.html',
  styleUrl: './doctor-dashboard.scss'
})
export class DoctorDashboard implements OnInit {

  constructor(private prescriptionService: PrescriptionService) {}

  prescriptions: Prescription[] = [];

  appointments = [
    {
      patient: 'Nderim Rama',
      type: 'Vizitë Kontrolluese',
      time: '09:30'
    },
    {
      patient: 'Elira Gashi',
      type: 'Konsultë Laboratori',
      time: '10:45'
    },
    {
      patient: 'Arben Krasniqi',
      type: 'Kontroll',
      time: '12:00'
    },
    {
      patient: 'Blerta Berisha',
      type: 'Vizitë Specialiste',
      time: '13:30'
    }
  ];

  patients = [
    { name: 'Nderim Rama', age: 34 },
    { name: 'Elira Gashi', age: 28 },
    { name: 'Arben Krasniqi', age: 45 },
    { name: 'Blerta Berisha', age: 31 }
  ];

  showPrescriptionForm = false;
  showPatientSearch = false;

  selectedPatient = '';
  medicine = '';
  dosage = '';
  instructions = '';

  searchText = '';

  ngOnInit(): void {
    this.prescriptionService.getPrescriptions().subscribe({
      next: data => {
        this.prescriptions = data;
      },
      error: error => {
        console.error('Gabim gjatë marrjes së recetave:', error);
        this.prescriptions = [];
      }
    });
  }

  get filteredPatients() {
    return this.patients.filter(patient =>
      patient.name.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  openPrescriptionForm(patient = ''): void {
    this.selectedPatient = patient;
    this.medicine = '';
    this.dosage = '';
    this.instructions = '';
    this.showPrescriptionForm = true;
  }

  savePrescription(): void {
    if (
      !this.selectedPatient ||
      !this.medicine.trim() ||
      !this.dosage.trim() ||
      !this.instructions.trim()
    ) {
      alert('Ju lutem plotësoni të gjitha fushat.');
      return;
    }

    this.prescriptionService.addPrescription({
      patient: this.selectedPatient,
      medicine: this.medicine.trim(),
      dosage: this.dosage.trim(),
      instructions: this.instructions.trim()
    });

    this.showPrescriptionForm = false;
    alert('Receta u krijua me sukses!');
  }

  openPatientSearch(): void {
    this.searchText = '';
    this.showPatientSearch = true;
  }

  closeForms(): void {
    this.showPrescriptionForm = false;
    this.showPatientSearch = false;
  }
}
