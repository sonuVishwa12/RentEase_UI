import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { TrendBadgeComponent } from '../../../shared/components/trend-badge/trend-badge.component';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [MatCardModule, MatIconModule, TrendBadgeComponent],
  templateUrl: './kpi-card.component.html',
  styleUrl: './kpi-card.component.scss',
})
export class KpiCardComponent {
  label = input.required<string>();
  value = input.required<string>();
  icon = input('apartment');
  image = input('');
  sprite = input<'building' | 'calendar' | 'people' | 'buildings' | ''>('');
  tone = input<'blue' | 'green' | 'orange' | 'purple'>('blue');
  current = input.required<number>();
  previous = input.required<number>();
  goodWhen = input<'up' | 'down'>('up');
  hint = input('vs last month');
}
