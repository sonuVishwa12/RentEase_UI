import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ChartConfiguration } from 'chart.js';
import { DashboardSummary } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { ChartComponent } from '../../../shared/components/chart/chart.component';
import { TrendBadgeComponent } from '../../../shared/components/trend-badge/trend-badge.component';

@Component({
  selector: 'app-property-summary',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatCardModule, MatProgressBarModule, ChartComponent, TrendBadgeComponent],
  templateUrl: './property-summary.component.html',
  styleUrl: './property-summary.component.scss',
})
export class PropertySummaryComponent {
  private auth = inject(AuthService);

  summary = input.required<DashboardSummary>();
  title = input('Property summary');

  readonly home = this.auth.homePath();
  readonly options = { cutout: '72%', plugins: { legend: { display: false } } } as ChartConfiguration['options'];

  /** vacant rooms last month = rooms then − rooms occupied then */
  previousVacant = computed(() => {
    const s = this.summary();
    return Math.max(0, s.rooms.previous - s.currentTenants.previous);
  });

  topProperties = computed(() => this.summary().properties.slice(0, 4));
  more = computed(() => Math.max(0, this.summary().properties.length - 4));

  donut = computed<ChartConfiguration['data']>(() => {
    const o = this.summary().occupancy;
    return {
      labels: ['Occupied', 'Vacant'],
      datasets: [{
        data: [o.occupiedRooms, o.vacantRooms],
        backgroundColor: ['var(--mat-sys-primary)', 'var(--mat-sys-surface-container-highest)'],
        borderWidth: 0,
      }],
    };
  });
}
