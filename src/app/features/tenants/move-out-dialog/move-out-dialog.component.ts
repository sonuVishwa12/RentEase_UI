import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NotifyService } from '../../../core/services/notify.service';
import { TenantService } from '../../../core/services/tenant.service';
import { today } from '../../../core/utils/date-utils';

export interface MoveOutData {
  tenantId: number;
  name: string;
  roomNumber: string;
}

@Component({
  selector: 'app-move-out-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './move-out-dialog.component.html',
  styleUrl: './move-out-dialog.component.scss',
})
export class MoveOutDialogComponent {
  private api = inject(TenantService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  private ref = inject<MatDialogRef<MoveOutDialogComponent, boolean>>(MatDialogRef);

  readonly data = inject<MoveOutData>(MAT_DIALOG_DATA);

  saving = signal(false);
  form = this.fb.nonNullable.group({ moveOutDate: [today(), Validators.required] });

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.api.moveOut(this.data.tenantId, this.form.getRawValue().moveOutDate).subscribe({
      next: () => {
        this.notify.success(`${this.data.name} moved out`);
        this.ref.close(true);
      },
      error: () => this.saving.set(false),
    });
  }
}
