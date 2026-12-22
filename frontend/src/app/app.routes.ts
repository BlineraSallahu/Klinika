
import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
  path: 'login',
  loadComponent: () =>
    import('./components/login/login')
      .then(m => m.Login)
},
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./components/dashboard/dashboard')
            .then(m => m.Dashboard)
      },
      {
        path: 'patients',
        loadComponent: () =>
          import('./components/patients/patient-management/patient-management')
            .then(m => m.PatientManagement)
      },
      {
        path: 'my-portal',
        loadComponent: () =>
          import('./components/patients/patients-dashboard/patient-dashboard')
            .then(m => m.PatientDashboard)
      },
      {
        path: 'appointments',
        loadComponent: () =>
          import('./components/appointments/patient-appointments/patient-appointments')
            .then(m => m.PatientAppointments)
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./components/users/user-management/user-management')
            .then(m => m.UserManagement)
      },
      {
        path: 'doctor-management',
        loadComponent: () =>
          import('./components/doctors/doctor-management/doctor-management')
            .then(m => m.DoctorManagement)
      },
      {
  path: 'doctors',
  loadComponent: () =>
    import('./components/doctors/doctor-list/doctor-list')
      .then(m => m.DoctorList)
},
{
  path: 'doctor-portal',
  loadComponent: () =>
    import('./components/doctors/doctor-dashboard/doctor-dashboard')
      .then(m => m.DoctorDashboard)
},
      {
        path: 'prescriptions',
        loadComponent: () =>
          import('./components/doctors/prescriptions/prescriptions')
            .then(m => m.Prescriptions)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];



