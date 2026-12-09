import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

// Shton "Authorization: Bearer <token>" ne cdo kerkese drejt /api
// dhe e con perdoruesin ne login nese token-i nuk vlen me (401/403).
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();

  const request =
    token && req.url.startsWith('/api')
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(request).pipe(
    catchError((error) => {
      const isLoginCall = req.url.includes('/api/auth/login');
      if (!isLoginCall && (error.status === 401 || (error.status === 403 && !auth.isLoggedIn()))) {
        auth.logout();
      }
      return throwError(() => error);
    })
  );
};
