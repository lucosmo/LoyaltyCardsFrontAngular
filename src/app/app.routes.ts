import { Routes } from '@angular/router';

import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login-page/login-page.component').then(
        (m) => m.LoginPageComponent
      )
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/pages/register-page/register-page.component').then(
        (m) => m.RegisterPageComponent
      )
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/pages/dashboard-page/dashboard-page.component').then(
        (m) => m.DashboardPageComponent
      )
  },
  {
    path: 'my-account',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/account/pages/my-account-page/my-account-page.component').then(
        (m) => m.MyAccountPageComponent
      )
  },
  {
    path: 'forbidden',
    loadComponent: () =>
      import('./features/dashboard/pages/forbidden-page.component').then(
        (m) => m.ForbiddenPageComponent
      )
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./features/dashboard/pages/admin-placeholder-page.component').then(
        (m) => m.AdminPlaceholderPageComponent
      )
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
