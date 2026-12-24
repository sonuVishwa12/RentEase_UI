import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { TenantService } from '../../../core/services/tenant.service';
import { PaymentService } from '../../../core/services/payment.service';
import { PaymentResponse } from '../../../core/models/api.models';

@Component({
  selector: 'app-tenant-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tenant-dashboard.component.html',
  styleUrl: './tenant-dashboard.component.scss'
})
export class TenantDashboardComponent implements OnInit {
  auth = inject(AuthService);
  private tenantService = inject(TenantService);
  private paymentService = inject(PaymentService);

  details: any;
  payments: PaymentResponse[] = [];

  ngOnInit() {
    this.load();
  }

  load() {
    const id = this.auth.user()?.tenantId ?? null;
    if (!id) return;
    this.tenantService.get(id).subscribe(res => (this.details = res));
    this.paymentService.listForTenant(id).subscribe(res => (this.payments = res.content));
  }

  pay(paymentId: number) {
    const ref = prompt('Enter UPI / Transaction Reference Number:');
    if (!ref) return;
    this.paymentService.payRent(paymentId, ref).subscribe(() => this.load());
  }
}
