import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { OwnerDashboardComponent } from './features/owner/owner-dashboard/owner-dashboard.component';
import { ManagerDashboardComponent } from './features/manager/manager-dashboard/manager-dashboard.component';
import { TenantDashboardComponent } from './features/tenant/tenant-dashboard/tenant-dashboard.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'owner', component: OwnerDashboardComponent, canActivate: [roleGuard(['OWNER'])] },
  { path: 'manager', component: ManagerDashboardComponent, canActivate: [roleGuard(['MANAGER'])] },
  { path: 'tenant', component: TenantDashboardComponent, canActivate: [roleGuard(['TENANT'])] },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];
