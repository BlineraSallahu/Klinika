
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  PrescriptionService,
  Prescription
} from '../../../services/prescription';

import {
  PatientService,
  Patient
} from '../../../services/patient.service';

import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-prescriptions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prescriptions.html',
  styleUrl: './prescriptions.scss'
})
export class Prescriptions implements OnInit {

  private auth = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  prescriptions: Prescription[] = [];
  patients: Patient[] = [];

  loading = true;
  patientsLoading = false;
  saving = false;

  showForm = false;

  selectedPatientId: number | null = null;
  medicine = '';
  dosage = '';
  instructions = '';

  get userRole(): string {
    return this.auth.getUser()?.role || '';
  }

  get canAddPrescription(): boolean {
    return [
      'Doctor',
      'Doktor',
      'Admin',
      'Administrator'
    ].includes(this.userRole);
  }

  constructor(
    private prescriptionService: PrescriptionService,
    private patientService: PatientService
  ) {}

  ngOnInit(): void {
    this.loadPrescriptions();
  }

  loadPrescriptions(): void {
    this.loading = true;
    this.cdr.detectChanges();

    this.prescriptionService.getPrescriptions().subscribe({
      next: (data) => {
        console.log('RECETAT NGA API:', data);

        this.prescriptions = data;
        this.loading = false;

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Gabim gjatë marrjes së recetave:', error);

        this.prescriptions = [];
        this.loading = false;

        this.cdr.detectChanges();
      }
    });
  }

  openForm(): void {
    this.showForm = true;
    this.patientsLoading = true;

    this.cdr.detectChanges();

    this.patientService.getPatients().subscribe({
      next: (data) => {
        this.patients = data;
        this.patientsLoading = false;

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Gabim gjatë marrjes së pacientëve:', error);

        this.patientsLoading = false;
        this.cdr.detectChanges();

        alert('Nuk u arrit të merren pacientët!');
      }
    });
  }

  closeForm(): void {
    this.showForm = false;
    this.selectedPatientId = null;
    this.medicine = '';
    this.dosage = '';
    this.instructions = '';

    this.cdr.detectChanges();
  }

  savePrescription(): void {
    if (
      !this.selectedPatientId ||
      !this.medicine.trim() ||
      !this.dosage.trim() ||
      !this.instructions.trim()
    ) {
      alert('Ju lutem plotësoni të gjitha fushat!');
      return;
    }

    this.saving = true;
    this.cdr.detectChanges();

    this.prescriptionService.addPrescription({
      patient_id: this.selectedPatientId,
      medicine: this.medicine.trim(),
      dosage: this.dosage.trim(),
      instructions: this.instructions.trim()
    }).subscribe({
      next: () => {
        this.saving = false;

        this.closeForm();
        this.loadPrescriptions();

        alert('Receta u shtua me sukses!');
      },
      error: (error) => {
        this.saving = false;

        console.error('Gabim gjatë shtimit të recetës:', error);

        this.cdr.detectChanges();

        alert(
          error.error?.message ||
          'Gabim gjatë shtimit të recetës!'
        );
      }
    });
  }
}
