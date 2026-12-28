import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TenantDetail, TenantType } from '../../../core/models/api.models';
import { NotifyService } from '../../../core/services/notify.service';
import { TenantService } from '../../../core/services/tenant.service';
import { clean } from '../../../core/utils/http-utils';

@Component({
  selector: 'app-tenant-edit-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  templateUrl: './tenant-edit-dialog.component.html',
  styleUrl: './tenant-edit-dialog.component.scss',
})
export class TenantEditDialogComponent {
  private api = inject(TenantService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  private ref = inject<MatDialogRef<TenantEditDialogComponent, TenantDetail>>(MatDialogRef);

  readonly tenant = inject<TenantDetail>(MAT_DIALOG_DATA);

  saving = signal(false);
  form = this.fb.nonNullable.group({
    name: [this.tenant?.name ?? '', [Validators.required, Validators.maxLength(100)]],
    phone: [this.tenant?.phone ?? '', [Validators.pattern(/^[0-9]{10}$/)]],
    tenantType: [(this.tenant?.tenantType ?? 'FAMILY') as TenantType],
    peopleCount: [this.tenant?.tenancy.peopleCount ?? 1, [Validators.required, Validators.min(1)]],
    monthlyRent: [this.tenant?.tenancy.monthlyRent ?? 0, [Validators.required, Validators.min(0)]],
  });

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.api.update(this.tenant.id, clean(this.form.getRawValue())).subscribe({
      next: updated => {
        this.notify.success('Tenant updated');
        this.ref.close(updated); // the page shows the new data
      },
      error: () => this.saving.set(false),
    });
  }
}
