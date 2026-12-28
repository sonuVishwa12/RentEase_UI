import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { forkJoin, of } from 'rxjs';
import { BuildingManagerResponse, BuildingResponse, UserResponse } from '../../../core/models/api.models';
import { BuildingService } from '../../../core/services/building.service';
import { NotifyService } from '../../../core/services/notify.service';
import { UserService } from '../../../core/services/user.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { AssignManagerDialogComponent } from '../assign-manager-dialog/assign-manager-dialog.component';
import { ManagerDialogComponent } from '../manager-dialog/manager-dialog.component';
import { ManagerEditDialogComponent } from '../manager-edit-dialog/manager-edit-dialog.component';

@Component({
  selector: 'app-managers',
  standalone: true,
  imports: [
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    EmptyStateComponent,
    SkeletonComponent,
  ],
  templateUrl: './managers.component.html',
  styleUrl: './managers.component.scss',
})
export class ManagersComponent implements OnInit {
  private users = inject(UserService);
  private buildingApi = inject(BuildingService);
  private dialog = inject(MatDialog);
  private notify = inject(NotifyService);

  readonly managerColumns = ['name', 'email', 'phone', 'status', 'actions'];
  readonly assignedColumns = ['manager', 'email', 'assignedOn', 'actions'];

  managers = signal<UserResponse[]>([]);
  buildings = signal<BuildingResponse[]>([]);
  assigned = signal<BuildingManagerResponse[]>([]);
  assignedManagerIds = signal<Set<number>>(new Set());
  selectedBuildingId = signal<number | null>(null);
  loading = signal(true);

  ngOnInit() {
    forkJoin({ managers: this.users.listManagers(), buildings: this.buildingApi.list() }).subscribe({
      next: r => {
        this.managers.set(r.managers.content);
        this.buildings.set(r.buildings.content);
        this.refreshAssignedIds(r.buildings.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  refreshAssignedIds(buildings = this.buildings()) {
    if (buildings.length === 0) {
      this.assignedManagerIds.set(new Set());
      return;
    }
    forkJoin(buildings.map(b => this.buildingApi.listManagers(b.id))).subscribe(lists => {
      const ids = new Set<number>();
      for (const list of lists) {
        for (const bm of list) ids.add(bm.managerId);
      }
      this.assignedManagerIds.set(ids);
    });
  }

  reloadManagers() {
    this.users.listManagers().subscribe(p => this.managers.set(p.content));
  }

  editManager(m: UserResponse) {
    this.dialog
      .open(ManagerEditDialogComponent, { data: m, width: '480px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe(updated => {
        if (updated) this.reloadManagers();
      });
  }

  deleteManager(m: UserResponse) {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Delete manager',
          message: `Permanently delete ${m.name}? Remove any building assignments first.`,
          confirmText: 'Delete',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe(ok => {
        if (!ok) return;
        this.users.deleteManager(m.id).subscribe(() => {
          this.notify.success('Manager deleted');
          this.reloadManagers();
        });
      });
  }

  openCreate() {
    this.dialog
      .open(ManagerDialogComponent, { width: '520px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((created?: UserResponse) => {
        if (!created) return;
        this.reloadManagers();
        this.openAssign(created); // offer to assign straight away
      });
  }

  openAssign(manager: UserResponse) {
    this.dialog
      .open(AssignManagerDialogComponent, {
        data: { manager, buildings: this.buildings() },
        width: '440px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe(ok => {
        if (ok) {
          this.refreshAssigned();
          this.refreshAssignedIds();
        }
      });
  }

  pickBuilding(id: number) {
    this.selectedBuildingId.set(id);
    this.refreshAssigned();
  }

  refreshAssigned() {
    const id = this.selectedBuildingId();
    if (!id) {
      this.assigned.set([]);
      return;
    }
    this.buildingApi.listManagers(id).subscribe(list => this.assigned.set(list));
  }

  remove(link: BuildingManagerResponse) {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Remove manager',
          message: `Remove ${link.managerName} from this building?`,
          confirmText: 'Remove',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe(ok => {
        if (!ok) return;
        this.buildingApi.removeManager(link.buildingId, link.managerId).subscribe(() => {
          this.notify.success('Manager removed');
          this.refreshAssigned();
          this.refreshAssignedIds();
        });
      });
  }
}
