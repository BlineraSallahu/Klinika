import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-login',
  standalone: true,
 imports: [CommonModule, FormsModule, InputTextModule, ButtonModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  errorMessage = '';
  loading = false;

  login() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Shkruani email-in dhe fjalëkalimin!';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    // Kerkesa shkon te backend-i: POST /api/auth/login (proxy -> http://localhost:3000)
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        if (err.status === 0 || err.status === 502 || err.status === 504) {
          this.errorMessage = 'Serveri (backend) nuk përgjigjet. A është ndezur me "npm run dev"?';
        } else {
          this.errorMessage = err.error?.message || 'Email ose fjalëkalimi nuk është i saktë!';
        }
      }
    });
  }
}
