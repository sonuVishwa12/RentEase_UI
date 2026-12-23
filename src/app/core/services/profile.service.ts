import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ProfileResponse } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/profile`;

  get() {
    return this.http.get<ProfileResponse>(this.base);
  }

  update(payload: { name?: string; phone?: string }) {
    return this.http.put<ProfileResponse>(this.base, payload);
  }
}
