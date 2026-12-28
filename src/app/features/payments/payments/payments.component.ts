import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { forkJoin } from 'rxjs';
import { PaymentResponse, PaymentStatus, PaymentType, TenantListItem } from '../../../core/models/api.models';
import { NotifyService } from '../../../core/services/notify.service';
import { PaymentService } from '../../../core/services/payment.service';
import { TenantService } from '../../../core/services/tenant.service';
import { today } from '../../../core/utils/date-utils';
import { formatMoney } from '../../../core/utils/math-utils';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { StatusChipComponent } from '../../../shared/components/status-chip/status-chip.component';
import { MarkPaidDialogComponent } from '../mark-paid-dialog/mark-paid-dialog.component';
import { PaymentDialogComponent } from '../payment-dialog/payment-dialog.component';

interface BillGroup {
  type: PaymentType;
  title: string;
  icon: string;
  tone: 'blue' | 'orange' | 'cyan' | 'purple';
  items: PaymentResponse[];
  pendingTotal: number;
}

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [
    CurrencyPipe, DatePipe,
    MatButtonModule, MatCardModule, MatIconModule, MatTableModule,
    MatFormFieldModule, MatSelectModule, MatProgressSpinnerModule,
    PageHeaderComponent, EmptyStateComponent, StatusChipComponent, SkeletonComponent,
  ],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.scss',
})
export class PaymentsComponent implements OnInit {
  tenantId = input<string>();

  private tenantApi = inject(TenantService);
  private api = inject(PaymentService);
  private dialog = inject(MatDialog);
  private notify = inject(NotifyService);

  readonly columns = ['month', 'amount', 'due', 'paidOn', 'status', 'reference', 'actions'];
  readonly money = formatMoney;
  private readonly todayText = today();

  current = signal<TenantListItem[]>([]);
  former = signal<TenantListItem[]>([]);
  items = signal<PaymentResponse[]>([]);
  selectedBuilding = signal<number | null>(null);
  selectedRoom = signal<number | null>(null);
  selectedTenant = signal<number | null>(null);
  statusFilter = signal<PaymentStatus | ''>('');
  loading = signal(true);

  buildings = computed(() => {
    const map = new Map<number, string>();
    for (const t of [...this.current(), ...this.former()]) {
      if (!map.has(t.buildingId)) map.set(t.buildingId, t.buildingName);
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  });

  rooms = computed(() => {
    const bId = this.selectedBuilding();
    const map = new Map<number, string>();
    for (const t of [...this.current(), ...this.former()]) {
      if ((bId == null || t.buildingId === bId) && !map.has(t.roomId)) {
        map.set(t.roomId, t.roomNumber);
      }
    }
    return Array.from(map.entries()).map(([id, roomNumber]) => ({ id, roomNumber }));
  });

  filteredCurrent = computed(() => {
    const bId = this.selectedBuilding();
    const rId = this.selectedRoom();
    return this.current().filter(t => (bId == null || t.buildingId === bId) && (rId == null || t.roomId === rId));
  });

  filteredFormer = computed(() => {
    const bId = this.selectedBuilding();
    const rId = this.selectedRoom();
    return this.former().filter(t => (bId == null || t.buildingId === bId) && (rId == null || t.roomId === rId));
  });

  groups = computed<BillGroup[]>(() => {
    const defs: { type: PaymentType; title: string; icon: string; tone: BillGroup['tone'] }[] = [
      { type: 'MONTHLY_RENT', title: 'Monthly rent', icon: 'home', tone: 'blue' },
      { type: 'ELECTRICITY_BILL', title: 'Electricity bills', icon: 'bolt', tone: 'orange' },
      { type: 'WATER_BILL', title: 'Water bills', icon: 'water_drop', tone: 'cyan' },
      { type: 'DEPOSIT', title: 'Security deposit', icon: 'savings', tone: 'purple' },
    ];
    const all = this.items();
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
          this.selectedBuilding.set(start.buildingId);
          this.selectedRoom.set(start.roomId);
          this.selectedTenant.set(start.id);
          this.load();
        } else {
          this.loading.set(false);
        }
      },
      error: () => this.loading.set(false),
    });
  }

  onBuilding(buildingId: number | null) {
    this.selectedBuilding.set(buildingId);
    this.selectedRoom.set(null);
    const next = this.filteredCurrent()[0] ?? this.filteredFormer()[0] ?? null;
    this.selectedTenant.set(next ? next.id : null);
    if (next) this.load();
    else this.items.set([]);
  }

  onRoom(roomId: number | null) {
    this.selectedRoom.set(roomId);
    const next = this.filteredCurrent()[0] ?? this.filteredFormer()[0] ?? null;
    this.selectedTenant.set(next ? next.id : null);
    if (next) this.load();
    else this.items.set([]);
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
    this.api.listForTenant(id, { status: this.statusFilter() || null, size: 100 }).subscribe({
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
