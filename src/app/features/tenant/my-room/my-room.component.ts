import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { TenantDetail } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { NotifyService } from '../../../core/services/notify.service';
import { TenantService } from '../../../core/services/tenant.service';
import { formatMoney } from '../../../core/utils/math-utils';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { StatusChipComponent } from '../../../shared/components/status-chip/status-chip.component';

@Component({
  selector: 'app-my-room',
  standalone: true,
  imports: [
    RouterLink, DatePipe,
    MatButtonModule, MatCardModule, MatIconModule, MatProgressSpinnerModule,
    StatusChipComponent, EmptyStateComponent,
  ],
  templateUrl: './my-room.component.html',
  styleUrl: './my-room.component.scss',
})
export class MyRoomComponent implements OnInit {
  private api = inject(TenantService);
  private auth = inject(AuthService);
  private notify = inject(NotifyService);

  readonly home = this.auth.homePath();
  readonly money = formatMoney;

  detail = signal<TenantDetail | null>(null);
  loading = signal(true);

  stayDuration = computed(() => {
    const d = this.detail();
    if (!d) return '—';
    const start = new Date(d.tenancy.moveInDate);
    const end = d.tenancy.moveOutDate ? new Date(d.tenancy.moveOutDate) : new Date();
    const months = Math.max(
      0,
      (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
    );
    if (months < 1) {
      const days = Math.max(1, Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      return `${days} day${days === 1 ? '' : 's'}`;
    }
    const years = Math.floor(months / 12);
    const rem = months % 12;
    if (years > 0 && rem > 0) return `${years} yr ${rem} mo`;
    if (years > 0) return `${years} yr`;
    return `${months} mo`;
  });

  copy(text: string, label: string) {
    navigator.clipboard?.writeText(text).then(() => {
      this.notify.success(`${label} copied`);
    });
  }

  ngOnInit() {
    const tenantId = this.auth.user()?.tenantId;
    if (!tenantId) {
      this.loading.set(false);
      return;
    }
    this.api.get(tenantId).subscribe({
      next: d => {
        this.detail.set(d);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
