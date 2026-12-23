import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/users`;

  createManager(payload: { name: string; email: string; phone?: string; password: string }) {
    return this.http.post<any>(this.base, payload);
  }
}
