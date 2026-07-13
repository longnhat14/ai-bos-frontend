import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Customer, Warranty, WarrantyStatus } from '../lib/types';
import { WarrantyStatusBadge, computeWarrantyDisplayStatus } from '../components/StatusBadge';

const FILTER_OPTIONS: { value: WarrantyStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'active', label: 'Còn hiệu lực' },
  { value: 'expired', label: 'Hết hạn' },
  { value: 'voided', label: 'Đã hủy' },
];

export function Warranties() {
  const [warranties, setWarranties] = useState<Warranty[]>([]);
  const [customers, setCustomers] = useState<Record<string, Customer>>({});
  const [filter, setFilter] = useState<WarrantyStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get('/api/v1/warranty'), api.get('/api/v1/customers')])
      .then(([warrantiesRes, customersRes]) => {
        setWarranties(warrantiesRes.data);
        const map: Record<string, Customer> = {};
        for (const c of customersRes.data) map[c.id] = c;
        setCustomers(map);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = warranties.filter((w) => {
    const displayStatus = computeWarrantyDisplayStatus(w);
    if (filter !== 'all' && displayStatus !== filter) return false;
    if (!search) return true;
    const customerName = customers[w.customerId]?.fullName?.toLowerCase() || '';
    return customerName.includes(search.toLowerCase()) || w.deviceModel?.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="p-8 max-w-5xl">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-ink-900">Bảo hành</h1>
        <p className="text-sm text-ink-500 mt-1">{warranties.length} bảo hành</p>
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
            placeholder="Tìm tên khách, thiết bị..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-ink-700/20 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as WarrantyStatus | 'all')}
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
              <th className="px-5 py-3 font-medium">Khách hàng</th>
              <th className="px-5 py-3 font-medium">Thiết bị</th>
              <th className="px-5 py-3 font-medium">Thời hạn</th>
              <th className="px-5 py-3 font-medium">Hết hạn ngày</th>
              <th className="px-5 py-3 font-medium">Trạng thái</th>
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
                  Chưa có bảo hành nào — tự động tạo khi ticket được đóng.
                </td>
              </tr>
            )}
            {filtered.map((w) => (
              <tr key={w.id} className="border-b border-ink-700/10 last:border-0 hover:bg-paper">
                <td className="px-5 py-3.5">
                  <Link
                    to={`/warranties/${w.id}`}
                    className="text-sm font-medium text-ink-900 hover:text-teal-600"
                  >
                    {customers[w.customerId]?.fullName || '—'}
                  </Link>
                </td>
                <td className="px-5 py-3.5 text-ink-700">
                  {[w.deviceType, w.deviceModel].filter(Boolean).join(' — ') || '—'}
                </td>
                <td className="px-5 py-3.5 data-tag text-ink-700">{w.warrantyMonths} tháng</td>
                <td className="px-5 py-3.5 data-tag text-ink-500 text-xs">
                  {new Date(w.endDate).toLocaleDateString('vi-VN')}
                </td>
                <td className="px-5 py-3.5">
                  <WarrantyStatusBadge status={computeWarrantyDisplayStatus(w)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
