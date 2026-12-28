import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotifyService } from '../services/notify.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const notify = inject(NotifyService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const isAuthCall = req.url.includes('/auth/');
      let message: string = err.error?.message ?? 'Something went wrong';

      if (err.status === 0) {
        message = 'Cannot reach the server. Check that rentease-api is running.';
      } else if (err.status === 401 && !isAuthCall) {
        message = 'Your session has expired. Please log in again.';
        auth.logout();
      } else if (err.status === 400 && Array.isArray(err.error?.errors) && err.error.errors.length) {
        message = err.error.errors
          .map((e: { field: string; message: string }) => `${e.field}: ${e.message}`)
          .join(', ');
      } else if (err.status === 403) {
        message = err.error?.message ?? 'You are not allowed to do this.';
      }

      notify.error(message);
      return throwError(() => err);
    })
  );
};
