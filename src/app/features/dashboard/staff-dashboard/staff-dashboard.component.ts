import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin } from 'rxjs';
import { DashboardSummary, PaymentReport } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { DashboardService } from '../../../core/services/dashboard.service';
import { PaymentService } from '../../../core/services/payment.service';
import { currentMonth, monthTitle } from '../../../core/utils/date-utils';
import { formatMoney } from '../../../core/utils/math-utils';
import { WelcomeBannerComponent } from '../welcome-banner/welcome-banner.component';
import { KpiCardComponent } from '../kpi-card/kpi-card.component';
import { OverviewStatsComponent } from '../overview-stats/overview-stats.component';
import { PaymentTrendComponent } from '../payment-trend/payment-trend.component';
import { PropertySummaryComponent } from '../property-summary/property-summary.component';
import { PendingPaymentsComponent } from '../pending-payments/pending-payments.component';

@Component({
  selector: 'app-staff-dashboard',
  standalone: true,
  imports: [
    RouterLink, MatButtonModule, MatCardModule, MatDividerModule, MatIconModule, MatProgressSpinnerModule,
    WelcomeBannerComponent, KpiCardComponent, OverviewStatsComponent, PaymentTrendComponent,
    PropertySummaryComponent, PendingPaymentsComponent,
  ],
  templateUrl: './staff-dashboard.component.html',
  styleUrl: './staff-dashboard.component.scss',
})
export class StaffDashboardComponent implements OnInit {
  private api = inject(DashboardService);
  private paymentApi = inject(PaymentService);
  private auth = inject(AuthService);

  readonly home = this.auth.homePath();
  readonly isOwner = this.auth.role() === 'OWNER';
  readonly money = formatMoney;

  name = computed(() => this.auth.user()?.name ?? '');
  subtitle = `Here is how ${monthTitle()} is going`;

  summary = signal<DashboardSummary | null>(null);
  pending = signal<PaymentReport | null>(null);
  loading = signal(true);

  ngOnInit() {
    forkJoin({
      summary: this.api.summary(),
      pending: this.paymentApi.report(currentMonth(), { status: 'PENDING', page: 0, size: 5 }),
    }).subscribe({
      next: r => {
        this.summary.set(r.summary);
        this.pending.set(r.pending);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
