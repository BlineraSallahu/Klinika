import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private user = inject(AuthService).getUser();

  // Te dhenat e perdoruesit te kycur (nga pergjigjja e /api/auth/login)
  fullName = this.user ? `${this.user.first_name} ${this.user.last_name}` : '';
  role = this.user?.role ?? '';
  initial = this.user?.first_name?.charAt(0).toUpperCase() ?? '';
}
