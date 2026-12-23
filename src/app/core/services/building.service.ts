import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { BuildingResponse, PageResponse } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class BuildingService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/buildings`;

  list(page = 0, size = 20) {
    return this.http.get<PageResponse<BuildingResponse>>(`${this.base}?page=${page}&size=${size}`);
  }

  get(id: number) {
    return this.http.get<BuildingResponse>(`${this.base}/${id}`);
  }

  create(payload: { name: string; location: string }) {
    return this.http.post<BuildingResponse>(this.base, payload);
  }

  update(id: number, payload: { name: string; location: string }) {
    return this.http.put<BuildingResponse>(`${this.base}/${id}`, payload);
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  assignManager(buildingId: number, managerId: number) {
    return this.http.post(`${this.base}/${buildingId}/managers`, { managerId });
  }

  listManagers(buildingId: number) {
    return this.http.get<any[]>(`${this.base}/${buildingId}/managers`);
  }

  removeManager(buildingId: number, managerId: number) {
    return this.http.delete<void>(`${this.base}/${buildingId}/managers/${managerId}`);
  }
}
