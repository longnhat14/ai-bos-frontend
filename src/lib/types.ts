export type TicketStatus =
  | 'received'
  | 'diagnosing'
  | 'quoted'
  | 'confirmed'
  | 'repairing'
  | 'testing'
  | 'closed'
  | 'cancelled';

export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface Ticket {
  id: string;
  ticketCode: string;
  customerId: string;
  assignedTechnicianId: string | null;
  issueDescription: string;
  deviceType: string | null;
  deviceModel: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  skillRequired: string[] | null;
  quotedPrice: number | null;
  finalPrice: number | null;
  createdAt: string;
  closedAt: string | null;
}

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  address: string | null;
  city: string | null;
  country: string;
  notes: string | null;
  customerScore: number;
  createdAt: string;
}

export interface TicketAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
}

// Cac trang thai co the chuyen toi tiep theo - PHAI khop dung VALID_TRANSITIONS
// o backend (tickets.service.ts) de tranh nguoi dung bam nut roi bi loi 400.
export const STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  received: ['diagnosing', 'cancelled'],
  diagnosing: ['quoted', 'cancelled'],
  quoted: ['confirmed', 'cancelled'],
  confirmed: ['repairing', 'cancelled'],
  repairing: ['testing', 'cancelled'],
  testing: ['closed', 'repairing'],
  closed: [],
  cancelled: [],
};

export interface TicketPart {
  id: string;
  ticketId: string;
  inventoryItemId: string;
  quantity: number;
  unitCostPrice: number;
  unitSellPrice: number;
}

export interface WarehouseItem {
  id: string;
  sku: string;
  name: string;
  unit: string | null;
  quantityOnHand: number;
  lowStockThreshold: number;
  costPrice: number;
  sellPrice: number;
  isActive: boolean;
  warrantyMonths: number | null;
  videoUrl: string | null;
}

export interface WarehouseItemImage {
  id: string;
  fileName: string;
  filePath: string;
  mimeType: string;
}

export interface PriceCatalogEntry {
  id: string;
  skillCode: string;
  description: string;
  laborPrice: number;
  warrantyMonths: number | null;
  isActive: boolean;
}

export type InvoiceStatus = 'unpaid' | 'paid' | 'cancelled';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  ticketId: string;
  customerId: string;
  partsAmount: number;
  laborAmount: number;
  totalAmount: number;
  status: InvoiceStatus;
  paidAt: string | null;
  createdAt: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  status: OrderStatus;
  totalAmount: number;
  notes: string | null;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  inventoryItemId: string;
  quantity: number;
  unitPrice: number;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

// Chuyen trang thai don hang KHONG bi rang buoc chat nhu Ticket (backend
// khong assertTransition) - nhung van gioi han lua chon hop ly de tranh
// nham lan (vd tu "completed" quay lai "pending" khong co y nghia thuc te).
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export type WarrantyStatus = 'active' | 'expired' | 'voided';

export interface Warranty {
  id: string;
  ticketId: string;
  customerId: string;
  deviceType: string | null;
  deviceModel: string | null;
  warrantyMonths: number;
  startDate: string;
  endDate: string;
  status: WarrantyStatus;
  notes: string | null;
  createdAt: string;
}

export const WARRANTY_STATUS_LABELS: Record<WarrantyStatus, string> = {
  active: 'Còn hiệu lực',
  expired: 'Hết hạn',
  voided: 'Đã hủy',
};

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  unpaid: 'Chưa thanh toán',
  paid: 'Đã thanh toán',
  cancelled: 'Đã hủy',
};

export const STATUS_LABELS: Record<TicketStatus, string> = {
  received: 'Đã nhận',
  diagnosing: 'Đang chẩn đoán',
  quoted: 'Đã báo giá',
  confirmed: 'Đã xác nhận',
  repairing: 'Đang sửa',
  testing: 'Đang kiểm tra',
  closed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: 'Thấp',
  normal: 'Bình thường',
  high: 'Cao',
  urgent: 'Khẩn cấp',
};
