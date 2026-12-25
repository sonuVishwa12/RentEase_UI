import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { BuildingResponse, PaymentReport, PaymentStatus, PaymentType } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { BuildingService } from '../../../core/services/building.service';
import { NotifyService } from '../../../core/services/notify.service';
import { PaymentService } from '../../../core/services/payment.service';
import { currentMonth } from '../../../core/utils/date-utils';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { StatusChipComponent } from '../../../shared/components/status-chip/status-chip.component';

@Component({
  selector: 'app-report',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    EmptyStateComponent,
    StatusChipComponent,
    SkeletonComponent,
  ],
  templateUrl: './report.component.html',
  styleUrl: './report.component.scss',
})
export class ReportComponent implements OnInit {
  private api = inject(PaymentService);
  private buildingApi = inject(BuildingService);
  private notify = inject(NotifyService);
  private auth = inject(AuthService);

  readonly home = this.auth.homePath();
  readonly types: PaymentType[] = ['MONTHLY_RENT', 'WATER_BILL', 'ELECTRICITY_BILL']; // a deposit has no billing month, so it is not in a monthly report
  readonly columns = ['tenant', 'room', 'type', 'amount', 'due', 'status', 'reference'];

  month = signal(currentMonth());
  buildingId = signal<number | null>(null);
  type = signal<PaymentType | ''>('');
  status = signal<PaymentStatus | ''>('');
  buildings = signal<BuildingResponse[]>([]);
  report = signal<PaymentReport | null>(null);
  loading = signal(false);

  ngOnInit() {
    this.buildingApi.list().subscribe(p => this.buildings.set(p.content));
    this.run();
  }

  run() {
    if (!this.month()) {
      this.notify.error('Choose a month');
      return;
    }
    this.loading.set(true);
    this.api
      .report(this.month(), {
        buildingId: this.buildingId(),
        paymentType: this.type() || null,
        status: this.status() || null,
      })
      .subscribe({
        next: r => {
          this.report.set(r);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }
}
