export type UserRole = "pelapor_guru" | "teknisi_sarpras" | "kepala_sarpras" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  unitOrDepartment: string;
  phone: string;
  avatarUrl?: string | null;
  title?: string | null;
  isActive: boolean;
  createdAt?: string;
}

export interface Category {
  id: number;
  name: string;
  code: string;
  icon: string;
  color: string;
  defaultSlaHours: number;
  description?: string | null;
}

export interface Location {
  id: number;
  name: string;
  unit: string;
  building: string;
  floor: string;
  description?: string | null;
  isActive: boolean;
}

export interface Asset {
  id: number;
  assetCode: string;
  name: string;
  categoryId: number;
  categoryName?: string;
  categoryIcon?: string;
  locationId: number;
  locationName?: string;
  locationUnit?: string;
  locationBuilding?: string;
  brandModel?: string | null;
  serialNumber?: string | null;
  condition: "baik" | "rusak_ringan" | "rusak_berat";
  purchaseYear?: number | null;
  estimatedValue?: string | number;
  notes?: string | null;
  createdAt?: string;
  ticketHistory?: Array<{
    id: number;
    ticketNumber: string;
    title: string;
    status: string;
    priority: string;
    actualCost: string;
    createdAt: string;
    completedAt?: string | null;
  }>;
}

export type TicketPriority = "rendah" | "sedang" | "tinggi" | "darurat";
export type TicketStatus =
  | "menunggu_konfirmasi"
  | "ditugaskan"
  | "sedang_dikerjakan"
  | "menunggu_sparepart"
  | "selesai"
  | "dibatalkan";

export interface TicketActivity {
  id: number;
  ticketId: number;
  userName: string;
  userRole: string;
  actionType: string;
  oldValue?: string | null;
  newValue?: string | null;
  note: string;
  createdAt: string;
}

export interface SparepartUsage {
  id: number;
  sparepartId: number;
  sparepartName?: string;
  sparepartCode?: string;
  sparepartUnit?: string;
  quantityUsed: number;
  unitCost: string;
  totalCost: string;
  usedAt: string;
  recordedBy: string;
}

export interface Ticket {
  id: number;
  ticketNumber: string;
  title: string;
  description: string;
  categoryId: number;
  categoryName?: string;
  categoryCode?: string;
  categoryIcon?: string;
  categoryColor?: string;
  locationId: number;
  locationName?: string;
  locationUnit?: string;
  locationBuilding?: string;
  assetId?: number | null;
  assetName?: string | null;
  assetCode?: string | null;
  priority: TicketPriority;
  status: TicketStatus;
  reporterId?: number | null;
  reporterName: string;
  reporterRole: string;
  reporterPhone: string;
  reporterUnit: string;
  assignedTechnicianId?: number | null;
  technicianName?: string | null;
  technicianAvatar?: string | null;
  technicianPhone?: string | null;
  technicianRole?: string | null;
  photoUrl?: string | null;
  completionPhotoUrl?: string | null;
  actionTaken?: string | null;
  estimatedCost: string | number;
  actualCost: string | number;
  dueDate?: string | null;
  completedAt?: string | null;
  rating?: number | null;
  feedbackComment?: string | null;
  isPublicReport: boolean;
  createdAt: string;
  updatedAt: string;
  activities?: TicketActivity[];
  sparepartUsages?: SparepartUsage[];
}

export interface Sparepart {
  id: number;
  code: string;
  name: string;
  category: string;
  stockQty: number;
  unit: string;
  minStock: number;
  unitPrice: string | number;
  locationStored: string;
  createdAt?: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface PreventiveSchedule {
  id: number;
  title: string;
  frequency: "mingguan" | "bulanan" | "triwulan" | "semesteran" | "tahunan";
  locationId?: number | null;
  locationName?: string | null;
  locationUnit?: string | null;
  categoryId?: number | null;
  categoryName?: string | null;
  categoryIcon?: string | null;
  assignedTechnicianId?: number | null;
  technicianName?: string | null;
  nextDueDate: string;
  lastDoneDate?: string | null;
  status: "menunggu_jadwal" | "waktunya_inspeksi" | "terlambat" | "selesai";
  checklistItems: string | ChecklistItem[];
  notes?: string | null;
  createdAt?: string;
}

export interface NotificationItem {
  id: number;
  userId?: number | null;
  title: string;
  message: string;
  link?: string | null;
  type: "ticket_new" | "ticket_assigned" | "ticket_resolved" | "low_stock" | "maintenance_due";
  isRead: boolean;
  createdAt: string;
}
