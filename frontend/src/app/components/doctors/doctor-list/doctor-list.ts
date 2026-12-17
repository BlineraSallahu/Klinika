import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DoctorService, Doctor } from '../../../services/doctor.service';

@Component({
  selector: 'app-doctor-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './doctor-list.html',
  styleUrl: './doctor-list.scss'
})
export class DoctorList implements OnInit {

  doctors: Doctor[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private doctorService: DoctorService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDoctors();
  }

  loadDoctors(): void {
    this.loading = true;
    this.errorMessage = '';

    this.doctorService.getDoctors().subscribe({
      next: (data) => {
        console.log('Mjekët e marrë nga API:', data);
        this.doctors = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Gabim gjatë marrjes së mjekëve:', error);
        this.errorMessage = 'Nuk mund të ngarkoheshin mjekët.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}