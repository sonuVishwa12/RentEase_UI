import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { PageResponse, TenantListItem } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class TenantService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/tenants`;

  list(buildingId?: number, status: 'ACTIVE' | 'INACTIVE' = 'ACTIVE') {
    const params = new URLSearchParams({ status });
    if (buildingId) params.set('buildingId', String(buildingId));
    return this.http.get<PageResponse<TenantListItem>>(`${this.base}?${params.toString()}`);
  }

  get(id: number) {
    return this.http.get<any>(`${this.base}/${id}`);
  }

  create(payload: any) {
    return this.http.post<any>(this.base, payload);
  }

  update(id: number, payload: any) {
    return this.http.put<any>(`${this.base}/${id}`, payload);
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  moveOut(id: number, moveOutDate: string) {
    return this.http.post<any>(`${this.base}/${id}/move-out`, { moveOutDate });
  }
}
