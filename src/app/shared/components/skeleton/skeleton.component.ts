import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  templateUrl: './skeleton.component.html',
  styleUrl: './skeleton.component.scss',
})
export class SkeletonComponent {
  variant = input<'lines' | 'card'>('lines');
  lines = input(4);
  items = computed(() => Array.from({ length: this.lines() }, (_, i) => i));
}
