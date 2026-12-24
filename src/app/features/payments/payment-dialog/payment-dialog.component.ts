import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { PaymentRequest, PaymentType } from '../../../core/models/api.models';
import { NotifyService } from '../../../core/services/notify.service';
import { PaymentService } from '../../../core/services/payment.service';
import { currentMonth, today } from '../../../core/utils/date-utils';

@Component({
  selector: 'app-payment-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  templateUrl: './payment-dialog.component.html',
  styleUrl: './payment-dialog.component.scss',
})
export class PaymentDialogComponent {
  private api = inject(PaymentService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  private ref = inject<MatDialogRef<PaymentDialogComponent, boolean>>(MatDialogRef);

  readonly data = inject<{ tenantId: number }>(MAT_DIALOG_DATA);
  readonly types: PaymentType[] = ['DEPOSIT', 'MONTHLY_RENT', 'WATER_BILL', 'ELECTRICITY_BILL'];

  saving = signal(false);
  form = this.fb.nonNullable.group({
    paymentType: ['MONTHLY_RENT' as PaymentType, Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    billingMonth: [currentMonth()],
    dueDate: [today(), Validators.required],
    notes: [''],
  });

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const isDeposit = v.paymentType === 'DEPOSIT';
    if (!isDeposit && !v.billingMonth) {
      this.notify.error('Billing month is required');
      return;
    }

    const dto: PaymentRequest = {
      paymentType: v.paymentType,
      amount: v.amount,
      dueDate: v.dueDate,
      billingMonth: isDeposit ? undefined : v.billingMonth, // a deposit must not have a billing month
      notes: v.notes || undefined,
    };
    this.saving.set(true);
    this.api.add(this.data.tenantId, dto).subscribe({
      next: () => {
        this.notify.success('Payment added');
        this.ref.close(true);
      },
      error: () => this.saving.set(false),
    });
  }
}
