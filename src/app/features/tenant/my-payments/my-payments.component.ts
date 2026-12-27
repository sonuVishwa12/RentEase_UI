import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { PaymentResponse, PaymentStatus, PaymentType } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { PaymentService } from '../../../core/services/payment.service';
import { today } from '../../../core/utils/date-utils';
import { formatMoney } from '../../../core/utils/math-utils';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { StatusChipComponent } from '../../../shared/components/status-chip/status-chip.component';
import { PayRentDialogComponent } from '../pay-rent-dialog/pay-rent-dialog.component';

interface BillGroup {
  type: PaymentType;
  title: string;
  icon: string;
  tone: 'blue' | 'orange' | 'cyan' | 'purple';
  items: PaymentResponse[];
  pendingTotal: number;
}

@Component({
  selector: 'app-my-payments',
  standalone: true,
  imports: [
    CurrencyPipe, DatePipe,
    MatButtonModule, MatButtonToggleModule, MatCardModule, MatIconModule,
    MatTableModule, MatProgressSpinnerModule,
    PageHeaderComponent, EmptyStateComponent, StatusChipComponent, SkeletonComponent,
  ],
  templateUrl: './my-payments.component.html',
  styleUrl: './my-payments.component.scss',
})
export class MyPaymentsComponent implements OnInit {
  private api = inject(PaymentService);
  private dialog = inject(MatDialog);
  private auth = inject(AuthService);

  readonly columns = ['month', 'amount', 'due', 'status', 'actions'];
  readonly money = formatMoney;
  private readonly todayText = today();

  items = signal<PaymentResponse[]>([]);
  filter = signal<'ALL' | PaymentStatus>('ALL');
  loading = signal(true);

  visible = computed(() => (this.filter() === 'ALL' ? this.items() : this.items().filter(p => p.status === this.filter())));
  pendingTotal = computed(() => this.items().filter(p => p.status === 'PENDING').reduce((sum, p) => sum + p.amount, 0));

  groups = computed<BillGroup[]>(() => {
    const defs: { type: PaymentType; title: string; icon: string; tone: BillGroup['tone'] }[] = [
      { type: 'MONTHLY_RENT', title: 'Monthly rent', icon: 'home', tone: 'blue' },
      { type: 'ELECTRICITY_BILL', title: 'Electricity bills', icon: 'bolt', tone: 'orange' },
      { type: 'WATER_BILL', title: 'Water bills', icon: 'water_drop', tone: 'cyan' },
      { type: 'DEPOSIT', title: 'Security deposit', icon: 'savings', tone: 'purple' },
    ];
    const all = this.visible();
    return defs
      .map(d => {
        const list = all
          .filter(p => p.paymentType === d.type)
          .sort((a, b) => (b.billingMonth ?? b.dueDate).localeCompare(a.billingMonth ?? a.dueDate));
        const pendingTotal = list.filter(p => p.status === 'PENDING').reduce((sum, p) => sum + p.amount, 0);
        return { ...d, items: list, pendingTotal };
      })
      .filter(g => g.items.length > 0);
  });

  isOverdue(p: PaymentResponse) {
    return p.status === 'PENDING' && p.dueDate < this.todayText;
  }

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
    this.api.listForTenant(tenantId, { size: 100 }).subscribe({
      next: page => {
        this.items.set(page.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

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
