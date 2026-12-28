import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { percentChange } from '../../../core/utils/math-utils';

@Component({
  selector: 'app-trend-badge',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './trend-badge.component.html',
  styleUrl: './trend-badge.component.scss',
})
export class TrendBadgeComponent {
  value = input.required<number>();
  previous = input.required<number>();
  unit = input<'percent' | 'points'>('percent');
  goodWhen = input<'up' | 'down'>('up');

  change = computed(() =>
    this.unit() === 'points' ? this.value() - this.previous() : percentChange(this.value(), this.previous())
  );

  direction = computed<'up' | 'down' | 'flat'>(() => {
    const c = Math.round(this.change() * 10) / 10;
    return c > 0 ? 'up' : c < 0 ? 'down' : 'flat';
  });

  /** green when the change is the good kind, red when it is the bad kind, grey when nothing changed */
  tone = computed(() => {
    const d = this.direction();
    return d === 'flat' ? 'flat' : d === this.goodWhen() ? 'good' : 'bad';
  });

  icon = computed(() => ({ up: 'trending_up', down: 'trending_down', flat: 'trending_flat' })[this.direction()]);

  text = computed(() => {
    const v = Math.abs(this.change()).toFixed(1);
    return this.unit() === 'points' ? `${v} pts` : `${v}%`;
  });
}
