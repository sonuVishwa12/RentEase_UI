import { Routes } from '@angular/router';
import { guestGuard } from './core/guards/guest.guard';
import { roleGuard } from './core/guards/role.guard';
import { PlaceholderComponent } from './shared/components/placeholder/placeholder.component';
import { ShellComponent } from './shared/layout/shell/shell.component';

const page = (title: string) => ({ component: PlaceholderComponent, data: { title } });

// pages that the Owner and the Manager share
const staffPages: Routes = [
  {
    path: 'buildings',
    loadComponent: () => import('./features/buildings/buildings/buildings.component').then(m => m.BuildingsComponent),
  },
  {
    path: 'rooms',
    loadComponent: () => import('./features/rooms/rooms/rooms.component').then(m => m.RoomsComponent),
  },
  {
    path: 'tenants',
    loadComponent: () => import('./features/tenants/tenants/tenants.component').then(m => m.TenantsComponent),
  },
  {
    path: 'tenants/new',
    loadComponent: () => import('./features/tenants/tenant-form/tenant-form.component').then(m => m.TenantFormComponent),
  },
  {
    path: 'tenants/:id',
    loadComponent: () => import('./features/tenants/tenant-detail/tenant-detail.component').then(m => m.TenantDetailComponent),
  },
  {
    path: 'payments',
    loadComponent: () => import('./features/payments/payments/payments.component').then(m => m.PaymentsComponent),
  },
  {
    path: 'reports',
    loadComponent: () => import('./features/reports/report/report.component').then(m => m.ReportComponent),
  },
  {
    path: 'profile',
    loadComponent: () => import('./features/profile/profile/profile.component').then(m => m.ProfileComponent),
  },
];

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent),
  },

  {
    path: 'owner',
    component: ShellComponent,
    canActivate: [roleGuard(['OWNER'])],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/staff-dashboard/staff-dashboard.component').then(m => m.StaffDashboardComponent),
      },
      {
        path: 'managers',
        loadComponent: () => import('./features/managers/managers/managers.component').then(m => m.ManagersComponent),
      }, // only the Owner has this page
      ...staffPages,
    ],
  },
  {
    path: 'manager',
    component: ShellComponent,
    canActivate: [roleGuard(['MANAGER'])],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/staff-dashboard/staff-dashboard.component').then(m => m.StaffDashboardComponent),
      },
      ...staffPages,
    ],
  },
  {
    path: 'tenant',
    component: ShellComponent,
    canActivate: [roleGuard(['TENANT'])],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/tenant/tenant-dashboard/tenant-dashboard.component').then(m => m.TenantDashboardComponent),
      },
      {
        path: 'room',
        loadComponent: () => import('./features/tenant/my-room/my-room.component').then(m => m.MyRoomComponent),
      },
      {
        path: 'payments',
        loadComponent: () => import('./features/tenant/my-payments/my-payments.component').then(m => m.MyPaymentsComponent),
      },
      {
    path: 'profile',
    loadComponent: () => import('./features/profile/profile/profile.component').then(m => m.ProfileComponent),
  },
    ],
  },

  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' },
];
