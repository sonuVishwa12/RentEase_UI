import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { BuildingResponse, RoomResponse, TenantCreateRequest, TenantType } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { BuildingService } from '../../../core/services/building.service';
import { NotifyService } from '../../../core/services/notify.service';
import { RoomService } from '../../../core/services/room.service';
import { TenantService } from '../../../core/services/tenant.service';
import { today } from '../../../core/utils/date-utils';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-tenant-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
  ],
  templateUrl: './tenant-form.component.html',
  styleUrl: './tenant-form.component.scss',
})
export class TenantFormComponent implements OnInit {
  private api = inject(TenantService);
  private roomApi = inject(RoomService);
  private buildingApi = inject(BuildingService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  private router = inject(Router);
  private auth = inject(AuthService);

  readonly home = this.auth.homePath();

  buildings = signal<BuildingResponse[]>([]);
  rooms = signal<RoomResponse[]>([]);
  buildingChosen = signal(false);
  saving = signal(false);

  form = this.fb.nonNullable.group({
    roomId: [0, [Validators.min(1)]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.pattern(/^[0-9]{10}$/)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]],
    tenantType: ['FAMILY' as TenantType, Validators.required],
    peopleCount: [1, [Validators.required, Validators.min(1)]],
    monthlyRent: [0, [Validators.required, Validators.min(0)]],
    depositAmount: [0, [Validators.required, Validators.min(0)]],
    moveInDate: [today(), Validators.required],
  });

  ngOnInit() {
    this.buildingApi.list().subscribe(p => this.buildings.set(p.content));
  }

  onBuilding(buildingId: number) {
    this.form.controls.roomId.setValue(0);
    this.rooms.set([]);
    this.buildingChosen.set(true);
    this.roomApi.list(buildingId, 'AVAILABLE').subscribe(p => this.rooms.set(p.content)); // available rooms only
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const dto: TenantCreateRequest = {
      name: v.name.trim(),
      email: v.email.trim(),
      phone: v.phone || undefined,
      password: v.password,
      tenantType: v.tenantType,
      roomId: v.roomId,
      peopleCount: v.peopleCount,
      monthlyRent: v.monthlyRent,
      depositAmount: v.depositAmount,
      moveInDate: v.moveInDate,
    };
    this.saving.set(true);
    this.api.create(dto).subscribe({
      next: () => {
        this.notify.success('Tenant added');
        this.router.navigate([this.home, 'tenants']);
      },
      error: () => this.saving.set(false),
    });
  }
}
