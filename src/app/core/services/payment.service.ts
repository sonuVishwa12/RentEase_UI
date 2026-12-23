import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { PageResponse, PaymentResponse } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);

  add(tenantId: number, payload: any) {
    return this.http.post<PaymentResponse>(`${environment.apiUrl}/tenants/${tenantId}/payments`, payload);
  }

  listForTenant(tenantId: number, status?: 'PENDING' | 'PAID') {
    const query = status ? `?status=${status}` : '';
    return this.http.get<PageResponse<PaymentResponse>>(`${environment.apiUrl}/tenants/${tenantId}/payments${query}`);
  }

  update(id: number, payload: any) {
    return this.http.put<PaymentResponse>(`${environment.apiUrl}/payments/${id}`, payload);
  }

  delete(id: number) {
    return this.http.delete<void>(`${environment.apiUrl}/payments/${id}`);
  }

  report(month: string, buildingId?: number) {
    const params = new URLSearchParams({ month });
    if (buildingId) params.set('buildingId', String(buildingId));
    return this.http.get<any>(`${environment.apiUrl}/payments?${params.toString()}`);
  }

  payRent(id: number, referenceNumber: string) {
    return this.http.post<PaymentResponse>(`${environment.apiUrl}/payments/${id}/pay`, { referenceNumber });
  }
}
