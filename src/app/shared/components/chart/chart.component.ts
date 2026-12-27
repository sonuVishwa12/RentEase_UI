import { Component, effect, ElementRef, inject, input, OnDestroy, viewChild } from '@angular/core';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';
import { ThemeService } from '../../../core/services/theme.service';
import { cssColor, resolveCssVars } from '../../../core/utils/color-utils';

Chart.register(...registerables);

@Component({
  selector: 'app-chart',
  standalone: true,
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.scss',
})
export class ChartComponent implements OnDestroy {
  type = input.required<ChartType>();
  data = input.required<ChartConfiguration['data']>();
  options = input<ChartConfiguration['options']>({});
  height = input(260);

  private theme = inject(ThemeService);
  private canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private chart?: Chart;

  constructor() {
    effect(onCleanup => {
      const el = this.canvas()?.nativeElement;
      if (!el) return;
      const type = this.type();
      const data = this.data();
      const options = this.options();
      this.theme.mode();
      const frame = requestAnimationFrame(() => this.draw(el, type, data, options));
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }

  private draw(el: HTMLCanvasElement, type: ChartType, data: ChartConfiguration['data'], options: ChartConfiguration['options']) {
    this.chart?.destroy();
    Chart.defaults.color = cssColor('--mat-sys-on-surface-variant');
    Chart.defaults.borderColor = cssColor('--mat-sys-outline-variant');
    Chart.defaults.font.family = 'Roboto, system-ui, sans-serif';

    const config = resolveCssVars({ type, data, options: { responsive: true, maintainAspectRatio: false, ...options } });
    this.chart = new Chart(el, config as ChartConfiguration);
  }

  ngOnDestroy() { this.chart?.destroy(); }
}
