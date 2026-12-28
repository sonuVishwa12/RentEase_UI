import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DashboardSummary } from '../../../core/models/api.models';
import { TrendBadgeComponent } from '../../../shared/components/trend-badge/trend-badge.component';

interface Tile {
  label: string;
  icon: string;
  value: string;
  current: number;
  previous: number;
  unit: 'percent' | 'points';
}

@Component({
  selector: 'app-overview-stats',
  standalone: true,
  imports: [MatIconModule, TrendBadgeComponent],
  templateUrl: './overview-stats.component.html',
  styleUrl: './overview-stats.component.scss',
})
export class OverviewStatsComponent {
  summary = input.required<DashboardSummary>();

  tiles = computed<Tile[]>(() => {
    const s = this.summary();
    return [
      { label: 'Total rooms', icon: 'meeting_room', value: s.rooms.value.toString(), current: s.rooms.value, previous: s.rooms.previous, unit: 'percent' },
      { label: 'Total buildings', icon: 'apartment', value: s.buildings.value.toString(), current: s.buildings.value, previous: s.buildings.previous, unit: 'percent' },
      { label: 'Active tenants', icon: 'groups', value: s.currentTenants.value.toString(), current: s.currentTenants.value, previous: s.currentTenants.previous, unit: 'percent' },
      { label: 'Payment success rate', icon: 'verified', value: `${s.paymentSuccessRate.value}%`, current: s.paymentSuccessRate.value, previous: s.paymentSuccessRate.previous, unit: 'points' },
    ];
  });
}
