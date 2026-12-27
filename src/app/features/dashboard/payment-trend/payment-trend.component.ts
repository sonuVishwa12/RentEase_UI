import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ChartConfiguration } from 'chart.js';
import { catchError, of, switchMap, tap } from 'rxjs';
import { TrendPoint, TrendView } from '../../../core/models/api.models';
import { DashboardService } from '../../../core/services/dashboard.service';
import { monthLabel } from '../../../core/utils/date-utils';
import { ChartComponent } from '../../../shared/components/chart/chart.component';

@Component({
  selector: 'app-payment-trend',
  standalone: true,
  imports: [MatButtonToggleModule, MatProgressSpinnerModule, ChartComponent],
  templateUrl: './payment-trend.component.html',
  styleUrl: './payment-trend.component.scss',
})
export class PaymentTrendComponent {
  private api = inject(DashboardService);

  view = signal<TrendView>('monthly');
  points = signal<TrendPoint[]>([]);
  loading = signal(true);

  hasData = computed(() => this.points().some(p => p.paid > 0 || p.pending > 0));
  subtitle = computed(() => this.view() === 'monthly' ? 'Last 6 months, by billing month' : 'Each day of this month');

  constructor() {
    toObservable(this.view).pipe(
      tap(() => this.loading.set(true)),
      switchMap(view => this.api.paymentTrend(view).pipe(catchError(() => of([] as TrendPoint[])))),
      takeUntilDestroyed(),
    ).subscribe(points => {
      this.points.set(points);
      this.loading.set(false);
    });
  }

  chartData = computed<ChartConfiguration['data']>(() => {
    const monthly = this.view() === 'monthly';
    const points = this.points();
    return {
      labels: points.map(p => (monthly ? monthLabel(p.label) : String(Number(p.label.slice(8))))),
      datasets: [
        {
          label: 'Paid',
          data: points.map(p => p.paid),
          borderColor: 'var(--mat-sys-primary)',
          backgroundColor: 'var(--mat-sys-primary-container)',
          fill: true,
          tension: 0.35,
          pointRadius: monthly ? 4 : 2,
        },
        {
          label: 'Pending',
          data: points.map(p => p.pending),
          borderColor: '#f59e0b',
          backgroundColor: 'transparent',
          borderDash: [6, 4],
          tension: 0.35,
          pointRadius: monthly ? 4 : 2,
        },
      ],
    };
  });

  readonly options: ChartConfiguration['options'] = {
    interaction: { mode: 'index', intersect: false },
    plugins: { legend: { position: 'bottom' } },
    scales: {
      y: { beginAtZero: true, ticks: { callback: value => '₹' + Number(value).toLocaleString('en-IN') } },
      x: { grid: { display: false } },
    },
  };

  onView(view: TrendView) { this.view.set(view); }
}
