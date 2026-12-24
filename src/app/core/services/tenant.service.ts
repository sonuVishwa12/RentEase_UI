import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import {
  MoveOutResponse,
  PageResponse,
  TenancyStatus,
  TenantCreated,
  TenantCreateRequest,
  TenantDetail,
  TenantListItem,
  TenantUpdateRequest,
} from '../models/api.models';
import { toParams } from '../utils/http-utils';

@Injectable({ providedIn: 'root' })
export class TenantService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/tenants`;

  list(f: { buildingId?: number | null; status?: TenancyStatus | null; page?: number; size?: number } = {}) {
    return this.http.get<PageResponse<TenantListItem>>(this.url, { params: toParams({ page: 0, size: 100, ...f }) });
  }
  get(id: number) { return this.http.get<TenantDetail>(`${this.url}/${id}`); }
  create(dto: TenantCreateRequest) { return this.http.post<TenantCreated>(this.url, dto); }
  update(id: number, dto: TenantUpdateRequest) { return this.http.put<TenantDetail>(`${this.url}/${id}`, dto); }
  delete(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
  moveOut(id: number, moveOutDate: string) {
    return this.http.post<MoveOutResponse>(`${this.url}/${id}/move-out`, { moveOutDate });
  }
}
