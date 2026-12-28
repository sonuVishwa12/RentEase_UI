import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { UserResponse } from '../../../core/models/api.models';
import { NotifyService } from '../../../core/services/notify.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-manager-edit-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './manager-edit-dialog.component.html',
  styleUrl: './manager-edit-dialog.component.scss',
})
export class ManagerEditDialogComponent {
  private fb = inject(FormBuilder);
  private users = inject(UserService);
  private notify = inject(NotifyService);
  private ref = inject(MatDialogRef<ManagerEditDialogComponent>);
  data = inject<UserResponse>(MAT_DIALOG_DATA);

  loading = signal(false);

  form = this.fb.nonNullable.group({
    name: [this.data.name, [Validators.required, Validators.maxLength(100)]],
    phone: [this.data.phone ?? '', [Validators.pattern(/^[0-9]{10}$/)]],
  });

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const { name, phone } = this.form.getRawValue();
    this.users.updateManager(this.data.id, {
      name: name.trim(),
      phone: phone.trim() || undefined,
    }).subscribe({
      next: updated => {
        this.notify.success('Manager updated');
        this.ref.close(updated);
      },
      error: () => this.loading.set(false),
    });
  }
}
