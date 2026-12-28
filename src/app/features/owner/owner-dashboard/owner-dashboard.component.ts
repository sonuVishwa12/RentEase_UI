import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { BuildingService } from '../../../core/services/building.service';
import { TenantService } from '../../../core/services/tenant.service';
import { BuildingResponse, TenantListItem } from '../../../core/models/api.models';

@Component({
  selector: 'app-owner-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './owner-dashboard.component.html',
  styleUrl: './owner-dashboard.component.scss'
})
export class OwnerDashboardComponent implements OnInit {
  auth = inject(AuthService);
  private buildingService = inject(BuildingService);
  private tenantService = inject(TenantService);

  buildings: BuildingResponse[] = [];
  tenants: TenantListItem[] = [];
  newName = '';
  newLocation = '';

  ngOnInit() {
    this.load();
  }

  load() {
    this.buildingService.list().subscribe(res => (this.buildings = res.content));
    this.tenantService.list().subscribe(res => (this.tenants = res.content));
  }

  createBuilding() {
    this.buildingService.create({ name: this.newName, location: this.newLocation }).subscribe(() => {
      this.newName = '';
      this.newLocation = '';
      this.load();
    });
  }
}
