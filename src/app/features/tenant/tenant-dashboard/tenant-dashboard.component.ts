import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PaymentResponse, TenantDetail } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { PaymentService } from '../../../core/services/payment.service';
import { TenantService } from '../../../core/services/tenant.service';
import { currentMonth, monthTitle, today } from '../../../core/utils/date-utils';
import { formatMoney } from '../../../core/utils/math-utils';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { KpiCardComponent } from '../../dashboard/kpi-card/kpi-card.component';
import { WelcomeBannerComponent } from '../../dashboard/welcome-banner/welcome-banner.component';

@Component({
  selector: 'app-tenant-dashboard',
  standalone: true,
  imports: [
    RouterLink, CurrencyPipe, DatePipe,
    MatButtonModule, MatCardModule, MatIconModule, MatProgressSpinnerModule, MatTableModule,
    WelcomeBannerComponent, KpiCardComponent, EmptyStateComponent,
  ],
  templateUrl: './tenant-dashboard.component.html',
  styleUrl: './tenant-dashboard.component.scss',
})
export class TenantDashboardComponent implements OnInit {
  private tenantApi = inject(TenantService);
  private paymentApi = inject(PaymentService);
  private auth = inject(AuthService);

  readonly home = this.auth.homePath();
  readonly money = formatMoney;
  readonly columns = ['type', 'month', 'amount', 'due', 'status'];
  private readonly todayText = today();
  private readonly thisMonth = currentMonth();

  name = computed(() => this.auth.user()?.name ?? '');
  loading = signal(true);
  detail = signal<TenantDetail | null>(null);
  payments = signal<PaymentResponse[]>([]);

  subtitle = computed(() => {
    const d = this.detail();
    return d
      ? `Room ${d.tenancy.roomNumber} · ${d.tenancy.buildingName} — ${monthTitle()}`
      : `Here is how ${monthTitle()} is going`;
  });

  pending = computed(() => this.payments().filter(p => p.status === 'PENDING'));
  pendingTotal = computed(() => this.pending().reduce((sum, p) => sum + p.amount, 0));
  paidThisMonth = computed(() =>
    this.payments()
      .filter(p => p.status === 'PAID' && p.billingMonth === this.thisMonth)
      .reduce((sum, p) => sum + p.amount, 0)
  );
  recentPayments = computed(() => this.payments().slice(0, 5));
  nextRent = computed(
    () =>
      this.pending()
        .filter(p => p.paymentType === 'MONTHLY_RENT')
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0] ?? null
  );

  isOverdue(due: string, status: string) {
    return status === 'PENDING' && due < this.todayText;
  }

  ngOnInit() {
    const tenantId = this.auth.user()?.tenantId;
    if (!tenantId) {
      this.loading.set(false);
      return;
    }
    forkJoin({
      detail: this.tenantApi.get(tenantId),
      payments: this.paymentApi.listForTenant(tenantId, { size: 50 }),
    }).subscribe({
      next: r => {
        this.detail.set(r.detail);
        this.payments.set(r.payments.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
