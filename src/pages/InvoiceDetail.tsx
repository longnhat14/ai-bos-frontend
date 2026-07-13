import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Customer, Invoice, Ticket } from '../lib/types';
import { InvoiceStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
}

export function InvoiceDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [marking, setMarking] = useState(false);

  async function load() {
    const { data } = await api.get(`/api/v1/invoices/${id}`);
    setInvoice(data);
    const [customerRes, ticketRes] = await Promise.all([
      api.get(`/api/v1/customers/${data.customerId}`),
      api.get(`/api/v1/tickets/${data.ticketId}`),
    ]);
    setCustomer(customerRes.data);
    setTicket(ticketRes.data);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleMarkPaid() {
    setError(null);
    setMarking(true);
    try {
      await api.patch(`/api/v1/invoices/${id}/mark-paid`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setMarking(false);
    }
  }

  if (loading || !invoice) {
    return <div className="p-8 text-sm text-ink-500">Đang tải...</div>;
  }

  return (
    <div className="p-8 max-w-2xl">
      <button
        onClick={() => navigate('/invoices')}
        className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900 mb-5"
      >
        <ArrowLeft size={15} />
        Quay lại danh sách
      </button>

      {error && (
        <div className="text-sm text-danger-500 bg-danger-500/10 rounded-lg px-3.5 py-2.5 mb-5">
          {error}
        </div>
      )}

      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900 data-tag">{invoice.invoiceNumber}</h1>
          <p className="text-xs text-ink-500 mt-1">
            Tạo ngày {new Date(invoice.createdAt).toLocaleDateString('vi-VN')}
            {invoice.paidAt && ` — Thanh toán ngày ${new Date(invoice.paidAt).toLocaleDateString('vi-VN')}`}
          </p>
        </div>
        <InvoiceStatusBadge status={invoice.status} />
      </header>

      {isAdmin && invoice.status === 'unpaid' && (
        <button
          onClick={handleMarkPaid}
          disabled={marking}
          className="flex items-center gap-2 bg-ink-900 hover:bg-ink-800 text-white text-sm font-medium rounded-lg px-4 py-2.5 mb-6 disabled:opacity-60"
        >
          <CheckCircle2 size={16} />
          {marking ? 'Đang xử lý...' : 'Đánh dấu đã thanh toán'}
        </button>
      )}

      <div className="grid grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
          <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
            Khách hàng
          </h2>
          {customer && (
            <Link to={`/customers/${customer.id}`} className="block hover:text-teal-600">
              <div className="text-sm font-medium text-ink-900">{customer.fullName}</div>
              <div className="text-sm text-ink-500 data-tag mt-0.5">{customer.phone}</div>
            </Link>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
          <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
            Ticket liên quan
          </h2>
          {ticket && (
            <Link to={`/tickets/${ticket.id}`} className="block hover:text-teal-600">
              <div className="text-sm font-medium data-tag text-ink-900">{ticket.ticketCode}</div>
              <div className="text-xs text-ink-500 mt-0.5 truncate">{ticket.issueDescription}</div>
            </Link>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-ink-700/10 p-5 mt-5">
        <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-4">
          Chi tiết thanh toán
        </h2>
        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-ink-700">Tiền công</span>
            <span className="data-tag text-ink-900">{formatCurrency(invoice.laborAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-700">Tiền linh kiện</span>
            <span className="data-tag text-ink-900">{formatCurrency(invoice.partsAmount)}</span>
          </div>
          <div className="flex justify-between pt-2.5 border-t border-ink-700/10 text-base font-semibold">
            <span className="text-ink-900">Tổng cộng</span>
            <span className="data-tag text-teal-600">{formatCurrency(invoice.totalAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
