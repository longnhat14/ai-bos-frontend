import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Customer, Invoice, InvoiceStatus } from '../lib/types';
import { InvoiceStatusBadge } from '../components/StatusBadge';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
}

const FILTER_OPTIONS: { value: InvoiceStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'unpaid', label: 'Chưa thanh toán' },
  { value: 'paid', label: 'Đã thanh toán' },
  { value: 'cancelled', label: 'Đã hủy' },
];

export function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Record<string, Customer>>({});
  const [filter, setFilter] = useState<InvoiceStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get('/api/v1/invoices'), api.get('/api/v1/customers')])
      .then(([invoicesRes, customersRes]) => {
        setInvoices(invoicesRes.data);
        const map: Record<string, Customer> = {};
        for (const c of customersRes.data) map[c.id] = c;
        setCustomers(map);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = invoices.filter((inv) => {
    if (filter !== 'all' && inv.status !== filter) return false;
    if (!search) return true;
    const customerName = customers[inv.customerId]?.fullName?.toLowerCase() || '';
    return (
      inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      customerName.includes(search.toLowerCase())
    );
  });

  const totalUnpaid = invoices
    .filter((inv) => inv.status === 'unpaid')
    .reduce((sum, inv) => sum + Number(inv.totalAmount), 0);

  return (
    <div className="p-8 max-w-5xl">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-ink-900">Hóa đơn</h1>
        <p className="text-sm text-ink-500 mt-1">
          {invoices.length} hóa đơn — {formatCurrency(totalUnpaid)} chưa thu
        </p>
      </header>

      {error && (
        <div className="text-sm text-danger-500 bg-danger-500/10 rounded-lg px-3.5 py-2.5 mb-5">
          {error}
        </div>
      )}

      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm mã hóa đơn, tên khách..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-ink-700/20 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as InvoiceStatus | 'all')}
          className="text-sm rounded-lg border border-ink-700/20 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          {FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-ink-700/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-700/10 text-left text-ink-500">
              <th className="px-5 py-3 font-medium">Mã hóa đơn</th>
              <th className="px-5 py-3 font-medium">Khách hàng</th>
              <th className="px-5 py-3 font-medium">Tổng tiền</th>
              <th className="px-5 py-3 font-medium">Trạng thái</th>
              <th className="px-5 py-3 font-medium">Ngày tạo</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-ink-500">
                  Đang tải...
                </td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-ink-500">
                  Chưa có hóa đơn nào — hóa đơn tự động tạo khi ticket được đóng.
                </td>
              </tr>
            )}
            {filtered.map((inv) => (
              <tr key={inv.id} className="border-b border-ink-700/10 last:border-0 hover:bg-paper">
                <td className="px-5 py-3.5">
                  <Link
                    to={`/invoices/${inv.id}`}
                    className="data-tag text-sm font-medium text-ink-900 hover:text-teal-600"
                  >
                    {inv.invoiceNumber}
                  </Link>
                </td>
                <td className="px-5 py-3.5 text-ink-700">
                  {customers[inv.customerId]?.fullName || '—'}
                </td>
                <td className="px-5 py-3.5 data-tag text-ink-900 font-medium">
                  {formatCurrency(inv.totalAmount)}
                </td>
                <td className="px-5 py-3.5">
                  <InvoiceStatusBadge status={inv.status} />
                </td>
                <td className="px-5 py-3.5 text-ink-500 data-tag text-xs">
                  {new Date(inv.createdAt).toLocaleDateString('vi-VN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
