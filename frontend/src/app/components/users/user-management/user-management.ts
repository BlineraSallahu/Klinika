
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';

import { UserService, User as ApiUser } from '../../../services/user.service';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    TableModule,
    InputTextModule,
    TooltipModule
  ],
  templateUrl: './user-management.html',
  styleUrl: './user-management.scss'
})
export class UserManagement implements OnInit {

  searchText = '';
  users: User[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.userService.getUsers().subscribe({
      next: (data: ApiUser[]) => {
        this.users = data.map(user => ({
          id: user.id,
          name: `${user.first_name} ${user.last_name}`,
          email: user.email,
          role: user.role
        }));

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.loading = false;

        this.errorMessage = error.status === 403
          ? 'Nuk keni leje për të parë përdoruesit.'
          : 'Nuk u arrit të merren përdoruesit nga databaza.';

        this.cdr.detectChanges();
      }
    });
  }

  get filteredUsers(): User[] {
    const search = this.searchText.toLowerCase();

    return this.users.filter(user =>
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search)
    );
  }

  get doctorCount(): number {
    return this.users.filter(user =>
      ['doctor', 'doktor'].includes(user.role.trim().toLowerCase())
    ).length;
  }

  get adminCount(): number {
    return this.users.filter(user =>
      ['admin', 'administrator'].includes(user.role.trim().toLowerCase())
    ).length;
  }

  deleteUser(id: number): void {
    const confirmed = confirm(
      'A jeni të sigurt që dëshironi ta fshini këtë përdorues?'
    );

    if (!confirmed) {
      return;
    }

    this.userService.deleteUser(id).subscribe({
      next: () => {
        this.users = this.users.filter(user => user.id !== id);
        this.cdr.detectChanges();
        alert('Përdoruesi u fshi me sukses!');
      },
      error: (error) => {
        alert(error.error?.message || 'Fshirja e përdoruesit dështoi.');
      }
    });
  }
}
