import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { PaymentResponse, PaymentStatus } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { PaymentService } from '../../../core/services/payment.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { StatusChipComponent } from '../../../shared/components/status-chip/status-chip.component';
import { PayRentDialogComponent } from '../pay-rent-dialog/pay-rent-dialog.component';

@Component({
  selector: 'app-my-payments',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    MatButtonModule,
    MatButtonToggleModule,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    EmptyStateComponent,
    StatusChipComponent,
    SkeletonComponent,
  ],
  templateUrl: './my-payments.component.html',
  styleUrl: './my-payments.component.scss',
})
export class MyPaymentsComponent implements OnInit {
  private api = inject(PaymentService);
  private dialog = inject(MatDialog);
  private auth = inject(AuthService);

  readonly columns = ['type', 'month', 'amount', 'due', 'status', 'actions'];

  items = signal<PaymentResponse[]>([]);
  filter = signal<'ALL' | PaymentStatus>('ALL');
  loading = signal(true);

  visible = computed(() => (this.filter() === 'ALL' ? this.items() : this.items().filter(p => p.status === this.filter())));
  pendingTotal = computed(() => this.items().filter(p => p.status === 'PENDING').reduce((sum, p) => sum + p.amount, 0));

  ngOnInit() {
    this.load();
  }

  load() {
    const tenantId = this.auth.user()?.tenantId;
    if (!tenantId) {
      this.loading.set(false);
      return;
    }
    this.loading.set(true);
    this.api.listForTenant(tenantId).subscribe({
      next: page => {
        this.items.set(page.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  /** Only a pending monthly rent can be paid by the tenant. */
  canPay(p: PaymentResponse) {
    return p.status === 'PENDING' && (
      p.paymentType === 'MONTHLY_RENT' ||
      p.paymentType === 'WATER_BILL' ||
      p.paymentType === 'ELECTRICITY_BILL'
    );
  }

  pay(p: PaymentResponse) {
    this.dialog
      .open(PayRentDialogComponent, { data: p, width: '460px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe(ok => {
        if (ok) this.load();
      });
  }
}
