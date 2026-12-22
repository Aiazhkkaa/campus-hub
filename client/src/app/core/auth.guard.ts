import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Only logged-in users. Others go to /login. */
export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.restoreSession();
  return auth.isLoggedIn() ? true : router.createUrlTree(['/login']);
};

/** Only logged-out users (landing, login, register). Logged-in users go to /home. */
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.restoreSession();
  return auth.isLoggedIn() ? router.createUrlTree(['/home']) : true;
};
