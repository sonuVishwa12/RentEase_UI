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
import { today } from '../../../core/utils/date-utils';

@Component({
  selector: 'app-mark-paid-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './mark-paid-dialog.component.html',
  styleUrl: './mark-paid-dialog.component.scss',
})
export class MarkPaidDialogComponent {
  private api = inject(PaymentService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  private ref = inject<MatDialogRef<MarkPaidDialogComponent, boolean>>(MatDialogRef);

  readonly payment = inject<PaymentResponse>(MAT_DIALOG_DATA);

  saving = signal(false);
  form = this.fb.nonNullable.group({ paymentDate: [today(), Validators.required], referenceNumber: [''] });

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.saving.set(true);
    this.api
      .update(this.payment.id, {
        status: 'PAID',
        paymentDate: v.paymentDate,
        referenceNumber: v.referenceNumber || undefined,
      })
      .subscribe({
        next: () => {
          this.notify.success('Marked as paid');
          this.ref.close(true);
        },
        error: () => this.saving.set(false),
      });
  }
}
