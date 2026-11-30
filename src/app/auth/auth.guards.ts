import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, take } from 'rxjs';
import { UserRole } from '../models/user-profile.model';
import { AuthService } from '../services/auth.service';

export const requireAuthentication: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthService).profile$.pipe(
    take(1),
    map((profile) => profile ? true : router.createUrlTree(['/auth'])),
  );
};

export const requireRole: CanActivateFn = (route) => {
  const router = inject(Router);
  const allowedRoles = route.data['roles'] as UserRole[];
  return inject(AuthService).profile$.pipe(
    take(1),
    map((profile) =>
      profile && allowedRoles.includes(profile.role)
        ? true
        : router.createUrlTree(['/tabs/tab2']),
    ),
  );
};