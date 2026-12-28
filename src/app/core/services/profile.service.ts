import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ProfileResponse, ProfileUpdateRequest } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/profile`;

  get() { return this.http.get<ProfileResponse>(this.url); }
  update(dto: ProfileUpdateRequest) { return this.http.put<ProfileResponse>(this.url, dto); }
}
