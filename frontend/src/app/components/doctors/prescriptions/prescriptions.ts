
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrescriptionService, Prescription } from '../../../services/prescription';

@Component({
  selector: 'app-prescriptions',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './prescriptions.html',
  styleUrl: './prescriptions.scss'
})
export class Prescriptions implements OnInit {

  prescriptions: Prescription[] = [];
  loading = true;

  constructor(private prescriptionService: PrescriptionService) {}

  ngOnInit(): void {
    this.prescriptionService.getPrescriptions().subscribe({
      next: (data) => {
        this.prescriptions = data;
         this.loading = false;
      },
      error: (error) => {
        console.error('Gabim gjatë marrjes së recetave:', error);
        this.prescriptions = [];
         this.loading = false;
      }
    });
  }
}
