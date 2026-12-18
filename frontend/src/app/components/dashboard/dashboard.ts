
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { PatientService } from '../../services/patient.service';
import { DoctorService } from '../../services/doctor.service';
import { AppointmentService, Appointment } from '../../services/appointment';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {

  totalPatients = 0;
  totalDoctors = 0;
  totalAppointments = 0;
  totalUsers = 0;

  latestAppointments: Appointment[] = [];

  private userRole: string;

  get isAdmin(): boolean {
    return ['Admin', 'Administrator'].includes(this.userRole);
  }

  constructor(
    private patientService: PatientService,
    private doctorService: DoctorService,
    private appointmentService: AppointmentService,
    private userService: UserService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {
    this.userRole = this.auth.getUser()?.role || '';
  }

  ngOnInit(): void {
    this.patientService.getPatients().subscribe({
      next: patients => {
        this.totalPatients = patients.length;
        this.cdr.detectChanges();
      },
      error: error => console.error('Pacientët:', error)
    });

    this.doctorService.getDoctors().subscribe({
      next: doctors => {
        this.totalDoctors = doctors.length;
        this.cdr.detectChanges();
      },
      error: error => console.error('Mjekët:', error)
    });

    this.appointmentService.getAppointments().subscribe({
      next: appointments => {
        this.totalAppointments = appointments.length;

        this.latestAppointments = [...appointments]
          .sort((a, b) =>
            new Date(b.appointment_date).getTime() -
            new Date(a.appointment_date).getTime()
          )
          .slice(0, 3);

        this.cdr.detectChanges();
      },
      error: error => console.error('Terminet:', error)
    });

    if (this.isAdmin) {
      this.userService.getUsers().subscribe({
        next: users => {
          this.totalUsers = users.length;
          this.cdr.detectChanges();
        },
        error: error => console.error('Përdoruesit:', error)
      });
    }
  }

  getStatusLabel(status: string): string {
    const value = status.toLowerCase();

    if (value.includes('confirm') || value.includes('konfirm')) {
      return 'Konfirmuar';
    }

    if (value.includes('pending') || value.includes('prit')) {
      return 'Në pritje';
    }

    if (value.includes('cancel') || value.includes('anul')) {
      return 'Anuluar';
    }

    return status;
  }

  getStatusClass(status: string): string {
    const value = status.toLowerCase();

    if (value.includes('confirm') || value.includes('konfirm')) {
      return 'confirmed';
    }

    if (value.includes('pending') || value.includes('prit')) {
      return 'pending';
    }

    if (value.includes('cancel') || value.includes('anul')) {
      return 'cancelled';
    }

    return '';
  }
}
