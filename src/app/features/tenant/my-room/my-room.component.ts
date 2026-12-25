import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TenantDetail } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { TenantService } from '../../../core/services/tenant.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusChipComponent } from '../../../shared/components/status-chip/status-chip.component';

@Component({
  selector: 'app-my-room',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, MatCardModule, MatIconModule, MatProgressSpinnerModule, PageHeaderComponent, StatusChipComponent, EmptyStateComponent],
  templateUrl: './my-room.component.html',
  styleUrl: './my-room.component.scss',
})
export class MyRoomComponent implements OnInit {
  private api = inject(TenantService);
  private auth = inject(AuthService);

  detail = signal<TenantDetail | null>(null);
  loading = signal(true);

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
