import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { BuildingResponse, UserResponse } from '../../../core/models/api.models';
import { BuildingService } from '../../../core/services/building.service';
import { NotifyService } from '../../../core/services/notify.service';

export interface AssignData {
  manager: UserResponse;
  buildings: BuildingResponse[];
}

@Component({
  selector: 'app-assign-manager-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatSelectModule, MatButtonModule],
  templateUrl: './assign-manager-dialog.component.html',
  styleUrl: './assign-manager-dialog.component.scss',
})
export class AssignManagerDialogComponent {
  private api = inject(BuildingService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  private ref = inject<MatDialogRef<AssignManagerDialogComponent, boolean>>(MatDialogRef);

  readonly data = inject<AssignData>(MAT_DIALOG_DATA);

  saving = signal(false);
  form = this.fb.nonNullable.group({ buildingId: [0, [Validators.min(1)]] });

  assign() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.api.assignManager(this.form.getRawValue().buildingId, this.data.manager.id).subscribe({
      next: () => {
        this.notify.success(`${this.data.manager.name} assigned`);
        this.ref.close(true);
      },
      error: () => this.saving.set(false),
    });
  }
}
