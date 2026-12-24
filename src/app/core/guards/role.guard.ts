import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { RoleName } from '../models/api.models';
import { AuthService } from '../services/auth.service';

export const roleGuard = (allowed: RoleName[]): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }
  const role = auth.role();
  if (!role || !allowed.includes(role)) {
    return router.createUrlTree([auth.homePath()]); // wrong area: send the user to their own area
  }
  return true;
};
