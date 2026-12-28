import { RoleName } from '../../core/models/api.models';

export interface NavItem {
  label: string;
  path: string;
  icon: string; // Material icon name
}

export const NAV_ITEMS: Record<RoleName, NavItem[]> = {
  OWNER: [
    { label: 'Dashboard', path: 'dashboard', icon: 'dashboard' },
    { label: 'Buildings', path: 'buildings', icon: 'apartment' },
    { label: 'Rooms',     path: 'rooms',     icon: 'meeting_room' },
    { label: 'Managers',  path: 'managers',  icon: 'supervisor_account' },
    { label: 'Tenants',   path: 'tenants',   icon: 'groups' },
    { label: 'Payments',  path: 'payments',  icon: 'payments' },
    { label: 'Reports',   path: 'reports',   icon: 'bar_chart' },
  ],
  MANAGER: [
    { label: 'Dashboard', path: 'dashboard', icon: 'dashboard' },
    { label: 'Buildings', path: 'buildings', icon: 'apartment' },
    { label: 'Rooms',     path: 'rooms',     icon: 'meeting_room' },
    { label: 'Tenants',   path: 'tenants',   icon: 'groups' },
    { label: 'Payments',  path: 'payments',  icon: 'payments' },
    { label: 'Reports',   path: 'reports',   icon: 'bar_chart' },
  ],
  TENANT: [
    { label: 'Home',        path: 'dashboard', icon: 'home' },
    { label: 'My Room',     path: 'room',      icon: 'meeting_room' },
    { label: 'My Payments', path: 'payments',  icon: 'payments' },
  ],
};
