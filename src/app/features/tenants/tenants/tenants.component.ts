import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { BuildingResponse, TenancyStatus, TenantListItem } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { BuildingService } from '../../../core/services/building.service';
import { TenantService } from '../../../core/services/tenant.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { StatusChipComponent } from '../../../shared/components/status-chip/status-chip.component';
import { MoveOutDialogComponent } from '../move-out-dialog/move-out-dialog.component';

@Component({
  selector: 'app-tenants',
  standalone: true,
  imports: [
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    EmptyStateComponent,
    StatusChipComponent,
    SkeletonComponent,
  ],
  templateUrl: './tenants.component.html',
  styleUrl: './tenants.component.scss',
})
export class TenantsComponent implements OnInit {
  private api = inject(TenantService);
  private buildingApi = inject(BuildingService);
  private dialog = inject(MatDialog);
  private auth = inject(AuthService);

  readonly home = this.auth.homePath();
  readonly columns = ['tenant', 'building', 'room', 'people', 'type', 'status', 'actions'];

  buildings = signal<BuildingResponse[]>([]);
  items = signal<TenantListItem[]>([]);
  buildingFilter = signal<number | null>(null); // null = all my buildings
  statusFilter = signal<TenancyStatus>('ACTIVE');
  loading = signal(true);

  ngOnInit() {
    this.buildingApi.list().subscribe(p => this.buildings.set(p.content));
    this.load();
  }

  onBuilding(id: number | null) {
    this.buildingFilter.set(id);
    this.load();
  }

  onStatus(status: TenancyStatus) {
    this.statusFilter.set(status);
    this.load();
  }

  load() {
    this.loading.set(true);
    this.api.list({ buildingId: this.buildingFilter(), status: this.statusFilter() }).subscribe({
      next: page => {
        this.items.set(page.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  moveOut(t: TenantListItem) {
    this.dialog
      .open(MoveOutDialogComponent, {
        data: { tenantId: t.id, name: t.name, roomNumber: t.roomNumber },
        width: '440px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe(ok => {
        if (ok) this.load();
      });
  }
}
