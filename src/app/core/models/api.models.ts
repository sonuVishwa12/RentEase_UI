export type RoleName = 'OWNER' | 'MANAGER' | 'TENANT';

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: {
    id: number;
    name: string;
    email: string;
    role: RoleName;
  };
}

export interface ProfileResponse {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: RoleName;
  status: string;
  tenantId: number | null;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface BuildingResponse {
  id: number;
  name: string;
  location: string;
  ownerId: number;
}

export interface RoomResponse {
  id: number;
  buildingId: number;
  roomNumber: string;
  roomType: '1_BHK' | '2_BHK' | '3_BHK' | 'STUDIO';
  status: 'AVAILABLE' | 'OCCUPIED';
}

export interface TenantListItem {
  id: number;
  name: string;
  email: string;
  tenantType: 'FAMILY' | 'BACHELOR';
  buildingId: number;
  buildingName: string;
  roomId: number;
  roomNumber: string;
  peopleCount: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface PaymentResponse {
  id: number;
  tenancyId: number;
  paymentType: 'DEPOSIT' | 'MONTHLY_RENT' | 'WATER_BILL' | 'ELECTRICITY_BILL' | 'OTHER';
  amount: number;
  billingMonth: string | null;
  dueDate: string;
  paymentDate: string | null;
  status: 'PENDING' | 'PAID';
  referenceNumber: string | null;
  notes: string | null;
}
