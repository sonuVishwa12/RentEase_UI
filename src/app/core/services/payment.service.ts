import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import {
  PageResponse,
  PaymentReport,
  PaymentRequest,
  PaymentResponse,
  PaymentStatus,
  PaymentType,
  PaymentUpdateRequest,
} from '../models/api.models';
import { toParams } from '../utils/http-utils';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);
  private api = environment.apiUrl;

  add(tenantId: number, dto: PaymentRequest) {
    return this.http.post<PaymentResponse>(`${this.api}/tenants/${tenantId}/payments`, dto);
  }
  listForTenant(
    tenantId: number,
    f: { paymentType?: PaymentType | null; status?: PaymentStatus | null; month?: string | null; page?: number; size?: number } = {}
  ) {
    return this.http.get<PageResponse<PaymentResponse>>(`${this.api}/tenants/${tenantId}/payments`, {
      params: toParams({ page: 0, size: 100, ...f }),
    });
  }
  update(id: number, dto: PaymentUpdateRequest) { return this.http.put<PaymentResponse>(`${this.api}/payments/${id}`, dto); }
  delete(id: number) { return this.http.delete<void>(`${this.api}/payments/${id}`); }
  report(
    month: string,
    f: { buildingId?: number | null; paymentType?: PaymentType | null; status?: PaymentStatus | null; page?: number; size?: number } = {}
  ) {
    return this.http.get<PaymentReport>(`${this.api}/payments`, { params: toParams({ month, page: 0, size: 50, ...f }) });
  }
  payRent(id: number, referenceNumber: string) {
    return this.http.post<PaymentResponse>(`${this.api}/payments/${id}/pay`, { referenceNumber });
  }
}
