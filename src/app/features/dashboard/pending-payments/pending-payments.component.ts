import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { PaymentReportItem } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { today } from '../../../core/utils/date-utils';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-pending-payments',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, MatButtonModule, MatCardModule, MatIconModule, MatTableModule, EmptyStateComponent],
  templateUrl: './pending-payments.component.html',
  styleUrl: './pending-payments.component.scss',
})
export class PendingPaymentsComponent {
  private auth = inject(AuthService);

  items = input.required<PaymentReportItem[]>();
  total = input(0);

  readonly home = this.auth.homePath();
  readonly columns = ['tenant', 'room', 'type', 'amount', 'due', 'actions'];
  private readonly todayText = today();

  /** due date before today (yyyy-MM-dd texts compare correctly) */
  isOverdue(due: string) { return due < this.todayText; }
}
