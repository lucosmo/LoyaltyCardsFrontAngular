import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthStateService } from '../auth/auth-state.service';

export const adminGuard: CanActivateFn = () => {
  const authStateService = inject(AuthStateService);
  const router = inject(Router);

  if (authStateService.role()?.toLowerCase() === 'admin') {
    return true;
  }

  return router.createUrlTree(['/forbidden']);
};
