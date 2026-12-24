import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CreateManagerRequest, PageResponse, UserResponse } from '../models/api.models';
import { toParams } from '../utils/http-utils';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/users`;

  createManager(dto: CreateManagerRequest) { return this.http.post<UserResponse>(this.url, dto); }
  listManagers(page = 0, size = 100) {
    return this.http.get<PageResponse<UserResponse>>(`${this.url}/managers`, { params: toParams({ page, size }) });
  }
}
