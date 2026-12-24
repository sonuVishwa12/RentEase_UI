import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { TenantDetail } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { NotifyService } from '../../../core/services/notify.service';
import { TenantService } from '../../../core/services/tenant.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusChipComponent } from '../../../shared/components/status-chip/status-chip.component';
import { MoveOutDialogComponent } from '../move-out-dialog/move-out-dialog.component';
import { TenantEditDialogComponent } from '../tenant-edit-dialog/tenant-edit-dialog.component';

@Component({
  selector: 'app-tenant-detail',
  standalone: true,
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    StatusChipComponent,
  ],
  templateUrl: './tenant-detail.component.html',
  styleUrl: './tenant-detail.component.scss',
})
export class TenantDetailComponent implements OnInit {
  id = input.required<string>(); // from /tenants/:id

  private api = inject(TenantService);
  private dialog = inject(MatDialog);
  private notify = inject(NotifyService);
  private router = inject(Router);
  private auth = inject(AuthService);

  readonly home = this.auth.homePath();

  detail = signal<TenantDetail | null>(null);
  loading = signal(true);

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.api.get(Number(this.id())).subscribe({
      next: d => {
        this.detail.set(d);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  edit() {
    this.dialog
      .open(TenantEditDialogComponent, { data: this.detail(), width: '520px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((updated?: TenantDetail) => {
        if (updated) this.detail.set(updated);
      });
  }

  moveOut() {
    const d = this.detail();
    if (!d) return;
    this.dialog
      .open(MoveOutDialogComponent, {
        data: { tenantId: d.id, name: d.name, roomNumber: d.tenancy.roomNumber },
        width: '440px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe(ok => {
        if (ok) this.load();
      });
  }

  remove() {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Delete tenant',
          message: 'This only works if no payment was ever recorded for the tenant.',
          confirmText: 'Delete',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe(ok => {
        if (!ok) return;
        this.api.delete(Number(this.id())).subscribe(() => {
          this.notify.success('Tenant deleted');
          this.router.navigate([this.home, 'tenants']);
        });
      });
  }
}
