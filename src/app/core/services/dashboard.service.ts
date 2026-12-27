import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { DashboardSummary, TrendPoint, TrendView } from '../models/api.models';
import { toParams } from '../utils/http-params';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/dashboard`;

  summary() {
    return this.http.get<DashboardSummary>(`${this.url}/summary`);
  }

  paymentTrend(view: TrendView, months = 6) {
    return this.http.get<TrendPoint[]>(`${this.url}/payment-trend`, { params: toParams({ view, months }) });
  }
}
