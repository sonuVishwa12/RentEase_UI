import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PaymentReportItem } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { BuildingService } from '../../../core/services/building.service';
import { PaymentService } from '../../../core/services/payment.service';
import { TenantService } from '../../../core/services/tenant.service';
import { currentMonth } from '../../../core/utils/date-utils';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-staff-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    EmptyStateComponent,
  ],
  templateUrl: './staff-dashboard.component.html',
  styleUrl: './staff-dashboard.component.scss',
})
export class StaffDashboardComponent implements OnInit {
  private buildingApi = inject(BuildingService);
  private tenantApi = inject(TenantService);
  private paymentApi = inject(PaymentService);
  private auth = inject(AuthService);

  readonly home = this.auth.homePath();
  readonly isOwner = this.auth.role() === 'OWNER';
  readonly now = new Date();
  readonly columns = ['tenant', 'room', 'type', 'amount', 'due'];

  name = computed(() => this.auth.user()?.name ?? '');
  loading = signal(true);
  buildingCount = signal(0);
  tenantCount = signal(0);
  paid = signal(0);
  pending = signal(0);
  pendingItems = signal<PaymentReportItem[]>([]);

  ngOnInit() {
    forkJoin({
      buildings: this.buildingApi.list(0, 1),
      tenants: this.tenantApi.list({ status: 'ACTIVE', page: 0, size: 1 }),
      report: this.paymentApi.report(currentMonth(), { status: 'PENDING', page: 0, size: 5 }),
    }).subscribe({
      next: r => {
        this.buildingCount.set(r.buildings.totalElements);
        this.tenantCount.set(r.tenants.totalElements);
        this.paid.set(r.report.summary.totalPaid);
        this.pending.set(r.report.summary.totalPending);
        this.pendingItems.set(r.report.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
