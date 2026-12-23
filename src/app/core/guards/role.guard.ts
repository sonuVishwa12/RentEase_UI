import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { RoleName } from '../models/api.models';

export const roleGuard = (allowed: RoleName[]): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const role = auth.getRole();

  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }
  if (!role || !allowed.includes(role)) {
    auth.redirectByRole();
    return false;
  }
  return true;
};
