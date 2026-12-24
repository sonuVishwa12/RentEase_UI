import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { UserResponse } from '../../../core/models/api.models';
import { NotifyService } from '../../../core/services/notify.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-manager-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './manager-dialog.component.html',
  styleUrl: './manager-dialog.component.scss',
})
export class ManagerDialogComponent {
  private users = inject(UserService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  private ref = inject<MatDialogRef<ManagerDialogComponent, UserResponse>>(MatDialogRef);

  saving = signal(false);
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]],
  });

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.users.createManager(this.form.getRawValue()).subscribe({
      next: manager => {
        this.notify.success('Manager created');
        this.ref.close(manager); // returns the new manager
      },
      error: () => this.saving.set(false),
    });
  }
}
