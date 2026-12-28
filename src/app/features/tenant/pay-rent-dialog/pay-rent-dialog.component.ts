import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { PaymentResponse } from '../../../core/models/api.models';
import { NotifyService } from '../../../core/services/notify.service';
import { PaymentService } from '../../../core/services/payment.service';

@Component({
  selector: 'app-pay-rent-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './pay-rent-dialog.component.html',
  styleUrl: './pay-rent-dialog.component.scss',
})
export class PayRentDialogComponent {
  private api = inject(PaymentService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  private ref = inject<MatDialogRef<PayRentDialogComponent, boolean>>(MatDialogRef);

  readonly payment = inject<PaymentResponse>(MAT_DIALOG_DATA);

  saving = signal(false);
  form = this.fb.nonNullable.group({ referenceNumber: ['', [Validators.required, Validators.maxLength(100)]] });

  pay() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.api.payRent(this.payment.id, this.form.getRawValue().referenceNumber.trim()).subscribe({
      next: () => {
        this.notify.success('Rent paid. Thank you!');
        this.ref.close(true);
      },
      error: () => this.saving.set(false),
    });
  }
}
