import { Component, computed, input } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-status-chip',
  standalone: true,
  imports: [MatChipsModule],
  templateUrl: './status-chip.component.html',
  styleUrl: './status-chip.component.scss',
})
export class StatusChipComponent {
  value = input.required<string>();

  tone = computed(() => {
    const map: Record<string, string> = {
      PAID: 'success', AVAILABLE: 'success', ACTIVE: 'success',
      PENDING: 'warning', OCCUPIED: 'warning', INACTIVE: 'muted',
    };
    return map[this.value()] ?? 'muted';
  });
  label = computed(() => this.value().replaceAll('_', ' '));
}
