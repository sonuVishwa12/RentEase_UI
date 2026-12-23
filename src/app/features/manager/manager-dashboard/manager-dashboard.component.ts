import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { BuildingService } from '../../../core/services/building.service';
import { TenantService } from '../../../core/services/tenant.service';
import { BuildingResponse, TenantListItem } from '../../../core/models/api.models';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './manager-dashboard.component.html',
  styleUrl: './manager-dashboard.component.scss'
})
export class ManagerDashboardComponent implements OnInit {
  auth = inject(AuthService);
  private buildingService = inject(BuildingService);
  private tenantService = inject(TenantService);

  buildings: BuildingResponse[] = [];
  tenants: TenantListItem[] = [];

  ngOnInit() {
    this.buildingService.list().subscribe(res => (this.buildings = res.content));
    this.tenantService.list().subscribe(res => (this.tenants = res.content));
  }
}
