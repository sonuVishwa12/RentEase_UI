import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { BuildingResponse } from '../../../core/models/api.models';
import { BuildingService } from '../../../core/services/building.service';
import { NotifyService } from '../../../core/services/notify.service';

@Component({
  selector: 'app-building-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './building-dialog.component.html',
  styleUrl: './building-dialog.component.scss',
})
export class BuildingDialogComponent {
  private api = inject(BuildingService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  private ref = inject<MatDialogRef<BuildingDialogComponent, boolean>>(MatDialogRef);

  readonly building = inject<BuildingResponse | null>(MAT_DIALOG_DATA); // null = add, a building = edit

  saving = signal(false);
  form = this.fb.nonNullable.group({
    name: [this.building?.name ?? '', [Validators.required, Validators.maxLength(150)]],
    location: [this.building?.location ?? '', [Validators.required, Validators.maxLength(255)]],
  });

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const dto = this.form.getRawValue();
    this.saving.set(true);
    const request = this.building ? this.api.update(this.building.id, dto) : this.api.create(dto);
    request.subscribe({
      next: () => {
        this.notify.success(this.building ? 'Building updated' : 'Building created');
        this.ref.close(true);
      },
      error: () => this.saving.set(false),
    });
  }
}
