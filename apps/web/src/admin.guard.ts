import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const adminGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const account = await auth.refresh();
  return account?.permissions.includes('admin:access') ? true : router.createUrlTree(['/login']);
};

export const usersGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.account()?.permissions.includes('users:manage') ? true : router.createUrlTree(['/admin']);
};
