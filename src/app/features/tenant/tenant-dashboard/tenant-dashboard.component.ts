import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PaymentResponse, TenantDetail } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { PaymentService } from '../../../core/services/payment.service';
import { TenantService } from '../../../core/services/tenant.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-tenant-dashboard',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe, MatButtonModule, MatCardModule, MatIconModule, MatProgressSpinnerModule, PageHeaderComponent],
  templateUrl: './tenant-dashboard.component.html',
  styleUrl: './tenant-dashboard.component.scss',
})
export class TenantDashboardComponent implements OnInit {
  private tenantApi = inject(TenantService);
  private paymentApi = inject(PaymentService);
  private auth = inject(AuthService);

  readonly home = this.auth.homePath();

  name = computed(() => this.auth.user()?.name ?? '');
  loading = signal(true);
  detail = signal<TenantDetail | null>(null);
  pending = signal<PaymentResponse[]>([]);

  pendingTotal = computed(() => this.pending().reduce((sum, p) => sum + p.amount, 0));
  nextRent = computed(
    () =>
      this.pending()
        .filter(p => p.paymentType === 'MONTHLY_RENT')
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0] ?? null
  );

  ngOnInit() {
    const tenantId = this.auth.user()?.tenantId;
    if (!tenantId) {
      this.loading.set(false);
      return;
    }
    forkJoin({
      detail: this.tenantApi.get(tenantId),
      pending: this.paymentApi.listForTenant(tenantId, { status: 'PENDING' }),
    }).subscribe({
      next: r => {
        this.detail.set(r.detail);
        this.pending.set(r.pending.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
