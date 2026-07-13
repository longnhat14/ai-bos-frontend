import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Customer } from '../lib/types';

export function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get('/api/v1/customers')
      .then((r) => setCustomers(r.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter(
    (c) =>
      !search ||
      c.fullName.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search),
  );

  return (
    <div className="p-8 max-w-5xl">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">Khách hàng</h1>
          <p className="text-sm text-ink-500 mt-1">{customers.length} khách hàng</p>
        </div>
        <Link
          to="/customers/new"
          className="flex items-center gap-2 bg-ink-900 hover:bg-ink-800 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
        >
          <Plus size={16} />
          Thêm khách hàng
        </Link>
      </header>

      {error && (
        <div className="text-sm text-danger-500 bg-danger-500/10 rounded-lg px-3.5 py-2.5 mb-5">
          {error}
        </div>
      )}

      <div className="relative max-w-xs mb-5">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm tên hoặc số điện thoại..."
          className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-ink-700/20 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        />
      </div>

      <div className="bg-white rounded-2xl border border-ink-700/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-700/10 text-left text-ink-500">
              <th className="px-5 py-3 font-medium">Họ tên</th>
              <th className="px-5 py-3 font-medium">Điện thoại</th>
              <th className="px-5 py-3 font-medium">Khu vực</th>
              <th className="px-5 py-3 font-medium">Ngày tạo</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-ink-500">
                  Đang tải...
                </td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-ink-500">
                  Chưa có khách hàng nào.
                </td>
              </tr>
            )}
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-ink-700/10 last:border-0 hover:bg-paper">
                <td className="px-5 py-3.5">
                  <Link
                    to={`/customers/${c.id}`}
                    className="text-sm font-medium text-ink-900 hover:text-teal-600"
                  >
                    {c.fullName}
                  </Link>
                </td>
                <td className="px-5 py-3.5 text-ink-700 data-tag">{c.phone}</td>
                <td className="px-5 py-3.5 text-ink-500">
                  {[c.city, c.country].filter(Boolean).join(', ') || '—'}
                </td>
                <td className="px-5 py-3.5 text-ink-500 data-tag text-xs">
                  {new Date(c.createdAt).toLocaleDateString('vi-VN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
