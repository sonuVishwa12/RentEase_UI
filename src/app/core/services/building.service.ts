import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import {
  BuildingManagerResponse,
  BuildingRequest,
  BuildingResponse,
  PageResponse,
} from '../models/api.models';
import { toParams } from '../utils/http-utils';

@Injectable({ providedIn: 'root' })
export class BuildingService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/buildings`;

  list(page = 0, size = 100) {
    return this.http.get<PageResponse<BuildingResponse>>(this.url, { params: toParams({ page, size }) });
  }
  get(id: number) { return this.http.get<BuildingResponse>(`${this.url}/${id}`); }
  create(dto: BuildingRequest) { return this.http.post<BuildingResponse>(this.url, dto); }
  update(id: number, dto: BuildingRequest) { return this.http.put<BuildingResponse>(`${this.url}/${id}`, dto); }
  delete(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }

  listManagers(id: number) { return this.http.get<BuildingManagerResponse[]>(`${this.url}/${id}/managers`); }
  assignManager(id: number, managerId: number) {
    return this.http.post<BuildingManagerResponse>(`${this.url}/${id}/managers`, { managerId });
  }
  removeManager(id: number, managerId: number) {
    return this.http.delete<void>(`${this.url}/${id}/managers/${managerId}`);
  }
}
