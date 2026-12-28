export type RoleName = 'OWNER' | 'MANAGER' | 'TENANT';
export type RoomType = '1_BHK' | '2_BHK' | '3_BHK';
export type RoomStatus = 'AVAILABLE' | 'OCCUPIED';
export type TenantType = 'FAMILY' | 'BACHELOR';
export type TenancyStatus = 'ACTIVE' | 'INACTIVE';
export type PaymentType = 'DEPOSIT' | 'MONTHLY_RENT' | 'WATER_BILL' | 'ELECTRICITY_BILL';
export type PaymentStatus = 'PENDING' | 'PAID';

export interface UserSummary { id: number; name: string; email: string; role: RoleName; }

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserSummary;
}

export interface ProfileResponse {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: RoleName;
  status: string;
  tenantId: number | null;
  createdAt: string;
}

export interface ProfileUpdateRequest {
  name: string;
  phone?: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface UserResponse {
  id: number; name: string; email: string; phone: string | null; role: RoleName; status: string;
}

export interface CreateManagerRequest { name: string; email: string; phone: string; password: string; }

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface BuildingRequest { name: string; location: string; }
export interface BuildingResponse { id: number; name: string; location: string; ownerId: number; imageBase64?: string | null; }

export interface BuildingManagerResponse {
  id: number; buildingId: number; managerId: number; managerName: string;
  email: string; phone: string | null; assignedAt: string;
}

export interface RoomRequest { roomNumber: string; roomType: RoomType; }
export interface RoomResponse {
  id: number; buildingId: number; roomNumber: string; roomType: RoomType; status: RoomStatus;
}

export interface TenantListItem {
  id: number; name: string; email: string; tenantType: TenantType;
  buildingId: number; buildingName: string; roomId: number; roomNumber: string;
  peopleCount: number; status: TenancyStatus;
}

export interface TenancyInfo {
  id: number; roomId: number; roomNumber: string; roomType: RoomType;
  buildingId: number; buildingName: string; peopleCount: number;
  monthlyRent: number; depositAmount: number;
  moveInDate: string; moveOutDate: string | null; status: TenancyStatus;
}

export interface TenantDetail {
  id: number; userId: number; name: string; email: string; phone: string | null;
  tenantType: TenantType; tenancy: TenancyInfo;
}

export interface TenantCreateRequest {
  name: string; email: string; phone?: string; password: string;
  tenantType: TenantType; roomId: number; peopleCount: number;
  monthlyRent: number; depositAmount: number; moveInDate: string;
}
export interface TenantCreated { id: number; tenancyId: number; roomId: number; status: TenancyStatus; }

export interface TenantUpdateRequest {
  name?: string; phone?: string; tenantType?: TenantType; peopleCount?: number; monthlyRent?: number;
}

export interface MoveOutResponse {
  id: number; tenancyId: number; roomId: number;
  tenancyStatus: TenancyStatus; moveOutDate: string; roomStatus: RoomStatus;
}

export interface PaymentRequest {
  paymentType: PaymentType; amount: number; billingMonth?: string; dueDate: string;
  status?: PaymentStatus; paymentDate?: string; referenceNumber?: string; notes?: string;
}
export interface PaymentUpdateRequest {
  amount?: number; dueDate?: string; status?: PaymentStatus; paymentDate?: string;
  referenceNumber?: string; notes?: string;
}
export interface PaymentResponse {
  id: number; tenancyId: number; paymentType: PaymentType; amount: number;
  billingMonth: string | null; dueDate: string; paymentDate: string | null;
  status: PaymentStatus; referenceNumber: string | null; notes: string | null; recordedBy: number;
}

export interface PaymentReportItem {
  id: number; tenancyId: number; tenantId: number; tenantName: string;
  buildingId: number; buildingName: string; roomNumber: string;
  paymentType: PaymentType; amount: number; billingMonth: string | null;
  dueDate: string; paymentDate: string | null; status: PaymentStatus; referenceNumber: string | null;
}
export interface PaymentReport {
  summary: { totalPaid: number; totalPending: number; count: number };
  content: PaymentReportItem[];
  page: number; size: number; totalElements: number; totalPages: number;
}

export interface Metric { value: number; previous: number; }

export interface Occupancy {
  totalRooms: number; occupiedRooms: number; vacantRooms: number;
  occupancyRate: number; previousOccupancyRate: number;
}

export interface PropertyOccupancy {
  buildingId: number; name: string; location: string;
  totalRooms: number; occupiedRooms: number; vacantRooms: number; occupancyRate: number;
}

export interface DashboardSummary {
  month: string; previousMonth: string;
  buildings: Metric; rooms: Metric; currentTenants: Metric;
  paidAmount: Metric; pendingAmount: Metric; paymentSuccessRate: Metric;
  occupancy: Occupancy; properties: PropertyOccupancy[];
}

export type TrendView = 'month' | 'monthly';
export interface TrendPoint { label: string; paid: number; pending: number; }
