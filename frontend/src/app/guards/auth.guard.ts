import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Lejon hyrjen ne faqet e brendshme vetem nese perdoruesi eshte i kycur.
export const authGuard: CanActivateFn = () => {
  // Gjate prerender-it ne server nuk ka localStorage; kontrolli behet ne shfletues
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;

  const auth = inject(AuthService);
  return auth.isLoggedIn() ? true : inject(Router).createUrlTree(['/login']);
};
