import type { InvoiceStatus, OrderStatus, TicketPriority, TicketStatus, WarrantyStatus } from '../lib/types';
import { INVOICE_STATUS_LABELS, ORDER_STATUS_LABELS, PRIORITY_LABELS, STATUS_LABELS, WARRANTY_STATUS_LABELS } from '../lib/types';

const STATUS_STYLES: Record<TicketStatus, string> = {
  received: 'bg-ink-900/8 text-ink-700',
  diagnosing: 'bg-amber-500/15 text-amber-700',
  quoted: 'bg-amber-500/15 text-amber-700',
  confirmed: 'bg-teal-500/15 text-teal-700',
  repairing: 'bg-teal-500/15 text-teal-700',
  testing: 'bg-teal-500/15 text-teal-700',
  closed: 'bg-ink-900/8 text-ink-500',
  cancelled: 'bg-danger-500/10 text-danger-500',
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

const PRIORITY_STYLES: Record<TicketPriority, string> = {
  low: 'text-ink-500',
  normal: 'text-ink-700',
  high: 'text-amber-600 font-medium',
  urgent: 'text-danger-500 font-semibold',
};

export function PriorityLabel({ priority }: { priority: TicketPriority }) {
  return <span className={`text-xs ${PRIORITY_STYLES[priority]}`}>{PRIORITY_LABELS[priority]}</span>;
}

const INVOICE_STATUS_STYLES: Record<InvoiceStatus, string> = {
  unpaid: 'bg-amber-500/15 text-amber-700',
  paid: 'bg-teal-500/15 text-teal-700',
  cancelled: 'bg-danger-500/10 text-danger-500',
};

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${INVOICE_STATUS_STYLES[status]}`}
    >
      {INVOICE_STATUS_LABELS[status]}
    </span>
  );
}

const WARRANTY_STATUS_STYLES: Record<WarrantyStatus, string> = {
  active: 'bg-teal-500/15 text-teal-700',
  expired: 'bg-ink-900/8 text-ink-500',
  voided: 'bg-danger-500/10 text-danger-500',
};

// Tinh trang thai THAT SU tu ngay het han - KHONG dua hoan toan vao truong
// "status" da luu san trong DB (backend chua co cron job tu dong cap nhat
// "expired" khi het han, chi tinh real-time khi goi rieng endpoint /check).
// Component nay tu tinh lai o Frontend de danh sach LUON chinh xac.
export function computeWarrantyDisplayStatus(warranty: { status: WarrantyStatus; endDate: string }): WarrantyStatus {
  if (warranty.status === 'voided') return 'voided';
  return new Date(warranty.endDate) > new Date() ? 'active' : 'expired';
}

export function WarrantyStatusBadge({ status }: { status: WarrantyStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${WARRANTY_STATUS_STYLES[status]}`}
    >
      {WARRANTY_STATUS_LABELS[status]}
    </span>
  );
}

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-ink-900/8 text-ink-700',
  confirmed: 'bg-amber-500/15 text-amber-700',
  completed: 'bg-teal-500/15 text-teal-700',
  cancelled: 'bg-danger-500/10 text-danger-500',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${ORDER_STATUS_STYLES[status]}`}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
