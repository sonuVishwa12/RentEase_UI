import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ProfileResponse } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { NotifyService } from '../../../core/services/notify.service';
import { ProfileService } from '../../../core/services/profile.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, PageHeaderComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit {
  private api = inject(ProfileService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  private auth = inject(AuthService);

  profile = signal<ProfileResponse | null>(null);
  saving = signal(false);

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    phone: ['', [Validators.pattern(/^[0-9]{10}$/)]],
  });
  pwForm = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]],
  });

  ngOnInit() {
    this.api.get().subscribe(p => {
      this.profile.set(p);
      this.form.setValue({ name: p.name, phone: p.phone ?? '' });
    });
  }

  saveProfile() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.saving.set(true);
    this.api.update({ name: v.name.trim(), phone: v.phone || undefined }).subscribe({
      next: p => {
        this.profile.set(p);
        this.auth.updateName(p.name); // the name in the toolbar changes at once
        this.notify.success('Profile updated');
        this.saving.set(false);
      },
      error: () => this.saving.set(false),
    });
  }

  changePassword() {
    if (this.pwForm.invalid) {
      this.pwForm.markAllAsTouched();
      return;
    }
    const p = this.profile();
    if (!p) return;
    this.saving.set(true);
    this.api.update({ name: p.name, ...this.pwForm.getRawValue() }).subscribe({
      next: () => {
        this.notify.success('Password changed');
        this.pwForm.reset();
        this.saving.set(false);
      },
      error: () => this.saving.set(false),
    });
  }
}
