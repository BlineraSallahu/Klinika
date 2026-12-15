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
    return this.userRole === 'Admin' || this.userRole === 'Administrator';
  }

  get isDoctor(): boolean {
    return this.userRole === 'Doctor' || this.userRole === 'Doktor';
  }

  logout(event: Event) {
    event.preventDefault();
    this.auth.logout();
  }
}
