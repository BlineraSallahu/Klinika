import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  private auth = inject(AuthService);

  get userRole(): string {
    return this.auth.getUser()?.role || '';
  }

  get isAdmin(): boolean {
    return ['Admin', 'Administrator'].includes(this.userRole);
  }

  get isDoctor(): boolean {
    return ['Doctor', 'Doktor'].includes(this.userRole);
  }

  get isReceptionist(): boolean {
    return ['Receptionist', 'Recepsioniste'].includes(this.userRole);
  }

  get isPatient(): boolean {
    return ['Patient', 'Pacient'].includes(this.userRole);
  }

  logout(event: Event) {
    event.preventDefault();
    this.auth.logout();
  }
}