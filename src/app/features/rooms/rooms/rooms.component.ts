import { Component, OnInit, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { BuildingResponse, RoomResponse, RoomStatus } from '../../../core/models/api.models';
import { BuildingService } from '../../../core/services/building.service';
import { NotifyService } from '../../../core/services/notify.service';
import { RoomService } from '../../../core/services/room.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { StatusChipComponent } from '../../../shared/components/status-chip/status-chip.component';
import { RoomDialogComponent } from '../room-dialog/room-dialog.component';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [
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
  templateUrl: './rooms.component.html',
  styleUrl: './rooms.component.scss',
})
export class RoomsComponent implements OnInit {
  buildingId = input<string>(); // from ?buildingId=

  private roomApi = inject(RoomService);
  private buildingApi = inject(BuildingService);
  private dialog = inject(MatDialog);
  private notify = inject(NotifyService);

  readonly columns = ['room', 'type', 'status', 'actions'];

  buildings = signal<BuildingResponse[]>([]);
  items = signal<RoomResponse[]>([]);
  selectedBuilding = signal<number | null>(null);
  statusFilter = signal<RoomStatus | ''>('');
  loading = signal(true);

  ngOnInit() {
    this.buildingApi.list().subscribe({
      next: page => {
        this.buildings.set(page.content);
        const wanted = Number(this.buildingId());
        const start = page.content.find(b => b.id === wanted) ?? page.content[0];
        if (start) {
          this.selectedBuilding.set(start.id);
          this.load();
        } else {
          this.loading.set(false);
        }
      },
      error: () => this.loading.set(false),
    });
  }

  onBuilding(id: number) {
    this.selectedBuilding.set(id);
    this.load();
  }

  onStatus(status: RoomStatus | '') {
    this.statusFilter.set(status);
    this.load();
  }

  load() {
    const id = this.selectedBuilding();
    if (!id) return;
    this.loading.set(true);
    this.roomApi.list(id, this.statusFilter() || null).subscribe({
      next: page => {
        this.items.set(page.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openForm(room: RoomResponse | null = null) {
    this.dialog
      .open(RoomDialogComponent, {
        data: { buildingId: this.selectedBuilding()!, room },
        width: '440px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe(saved => {
        if (saved) this.load();
      });
  }

  remove(r: RoomResponse) {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Delete room',
          message: `Delete room ${r.roomNumber}?`,
          confirmText: 'Delete',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe(ok => {
        if (!ok) return;
        this.roomApi.delete(r.id).subscribe(() => {
          this.notify.success('Room deleted');
          this.load();
        });
      });
  }
}
