import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { forkJoin } from 'rxjs';
import { PaymentResponse, PaymentStatus, TenantListItem } from '../../../core/models/api.models';
import { NotifyService } from '../../../core/services/notify.service';
import { PaymentService } from '../../../core/services/payment.service';
import { TenantService } from '../../../core/services/tenant.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { StatusChipComponent } from '../../../shared/components/status-chip/status-chip.component';
import { MarkPaidDialogComponent } from '../mark-paid-dialog/mark-paid-dialog.component';
import { PaymentDialogComponent } from '../payment-dialog/payment-dialog.component';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    EmptyStateComponent,
    StatusChipComponent,
    SkeletonComponent,
  ],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.scss',
})
export class PaymentsComponent implements OnInit {
  tenantId = input<string>(); // from ?tenantId=

  private tenantApi = inject(TenantService);
  private api = inject(PaymentService);
  private dialog = inject(MatDialog);
  private notify = inject(NotifyService);

  readonly columns = ['type', 'month', 'amount', 'due', 'paidOn', 'status', 'reference', 'actions'];

  current = signal<TenantListItem[]>([]);
  former = signal<TenantListItem[]>([]);
  items = signal<PaymentResponse[]>([]);
  selectedTenant = signal<number | null>(null);
  statusFilter = signal<PaymentStatus | ''>('');
  loading = signal(true);

  ngOnInit() {
    forkJoin({
      current: this.tenantApi.list({ status: 'ACTIVE' }),
      former: this.tenantApi.list({ status: 'INACTIVE' }),
    }).subscribe({
      next: r => {
        this.current.set(r.current.content);
        this.former.set(r.former.content);
        const wanted = Number(this.tenantId());
        const all = [...r.current.content, ...r.former.content];
        const start = all.find(t => t.id === wanted) ?? r.current.content[0] ?? all[0];
        if (start) {
          this.selectedTenant.set(start.id);
          this.load();
        } else {
          this.loading.set(false);
        }
      },
      error: () => this.loading.set(false),
    });
  }

  onTenant(id: number) {
    this.selectedTenant.set(id);
    this.load();
  }

  onStatus(status: PaymentStatus | '') {
    this.statusFilter.set(status);
    this.load();
  }

  load() {
    const id = this.selectedTenant();
    if (!id) return;
    this.loading.set(true);
    this.api.listForTenant(id, { status: this.statusFilter() || null }).subscribe({
      next: page => {
        this.items.set(page.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openAdd() {
    this.dialog
      .open(PaymentDialogComponent, { data: { tenantId: this.selectedTenant()! }, width: '520px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe(ok => {
        if (ok) this.load();
      });
  }

  markPaid(p: PaymentResponse) {
    this.dialog
      .open(MarkPaidDialogComponent, { data: p, width: '440px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe(ok => {
        if (ok) this.load();
      });
  }

  remove(p: PaymentResponse) {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: { title: 'Delete payment', message: 'Delete this pending payment?', confirmText: 'Delete', danger: true },
      })
      .afterClosed()
      .subscribe(ok => {
        if (!ok) return;
        this.api.delete(p.id).subscribe(() => {
          this.notify.success('Payment deleted');
          this.load();
        });
      });
  }
}
