import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { BuildingResponse } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { BuildingService } from '../../../core/services/building.service';
import { NotifyService } from '../../../core/services/notify.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { BuildingDialogComponent } from '../building-dialog/building-dialog.component';

@Component({
  selector: 'app-buildings',
  standalone: true,
  imports: [
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    EmptyStateComponent,
    SkeletonComponent,
  ],
  templateUrl: './buildings.component.html',
  styleUrl: './buildings.component.scss',
})
export class BuildingsComponent implements OnInit {
  private api = inject(BuildingService);
  private dialog = inject(MatDialog);
  private notify = inject(NotifyService);
  private auth = inject(AuthService);

  readonly home = this.auth.homePath();
  readonly isOwner = this.auth.role() === 'OWNER';

  items = signal<BuildingResponse[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.api.list().subscribe({
      next: page => {
        this.items.set(page.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  /** Picks one of 4 pictures by id. The pictures are added in task P5; until then the gradient shows. */
  imgFor(b: BuildingResponse) {
    if (b.imageBase64) {
      const src = b.imageBase64.startsWith('data:') ? b.imageBase64 : `data:image/jpeg;base64,${b.imageBase64}`;
      return `url(${src})`;
    }
    return `url(/images/building-${(b.id % 4) + 1}.jpg)`;
  }

  openForm(building: BuildingResponse | null = null) {
    this.dialog
      .open(BuildingDialogComponent, { data: building, width: '480px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe(saved => {
        if (saved) this.load();
      });
  }

  remove(b: BuildingResponse) {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Delete building',
          message: `Delete "${b.name}"? This cannot be undone.`,
          confirmText: 'Delete',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe(ok => {
        if (!ok) return;
        this.api.delete(b.id).subscribe(() => {
          this.notify.success('Building deleted');
          this.load();
        });
      });
  }
}
