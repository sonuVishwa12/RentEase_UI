import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      let message = 'Something went wrong';
      if (err.status === 0) {
        message = 'Cannot reach server (CORS or network error). Check that rentease-api is running.';
      } else if (err.status === 401) {
        message = 'Session expired. Please log in again.';
        auth.logout();
      } else if (err.error?.message) {
        message = err.error.message;
      }
      alert(message);
      return throwError(() => err);
    })
  );
};
