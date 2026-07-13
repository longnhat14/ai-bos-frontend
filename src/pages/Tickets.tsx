import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { api } from '../lib/api';
import type { Ticket, TicketStatus } from '../lib/types';
import { STATUS_LABELS } from '../lib/types';
import { StatusBadge, PriorityLabel } from '../components/StatusBadge';

const FILTER_OPTIONS: { value: TicketStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'received', label: STATUS_LABELS.received },
  { value: 'diagnosing', label: STATUS_LABELS.diagnosing },
  { value: 'quoted', label: STATUS_LABELS.quoted },
  { value: 'confirmed', label: STATUS_LABELS.confirmed },
  { value: 'repairing', label: STATUS_LABELS.repairing },
  { value: 'testing', label: STATUS_LABELS.testing },
  { value: 'closed', label: STATUS_LABELS.closed },
  { value: 'cancelled', label: STATUS_LABELS.cancelled },
];

export function Tickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filter, setFilter] = useState<TicketStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = filter === 'all' ? {} : { status: filter };
    api
      .get('/api/v1/tickets', { params })
      .then((r) => setTickets(r.data))
      .finally(() => setLoading(false));
  }, [filter]);

  const filtered = tickets.filter(
    (t) =>
      !search ||
      t.ticketCode.toLowerCase().includes(search.toLowerCase()) ||
      t.issueDescription.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-8 max-w-6xl">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">Ticket sửa chữa</h1>
          <p className="text-sm text-ink-500 mt-1">{tickets.length} ticket</p>
        </div>
        <Link
          to="/tickets/new"
          className="flex items-center gap-2 bg-ink-900 hover:bg-ink-800 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
        >
          <Plus size={16} />
          Tạo ticket mới
        </Link>
      </header>

      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm mã ticket, mô tả lỗi..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-ink-700/20 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as TicketStatus | 'all')}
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
              <th className="px-5 py-3 font-medium">Mã ticket</th>
              <th className="px-5 py-3 font-medium">Mô tả lỗi</th>
              <th className="px-5 py-3 font-medium">Trạng thái</th>
              <th className="px-5 py-3 font-medium">Ưu tiên</th>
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
                  Không có ticket nào.
                </td>
              </tr>
            )}
            {filtered.map((ticket) => (
              <tr
                key={ticket.id}
                className="border-b border-ink-700/10 last:border-0 hover:bg-paper cursor-pointer"
              >
                <td className="px-5 py-3.5">
                  <Link to={`/tickets/${ticket.id}`} className="data-tag text-sm font-medium text-ink-900 hover:text-teal-600">
                    {ticket.ticketCode}
                  </Link>
                </td>
                <td className="px-5 py-3.5 text-ink-700 max-w-xs truncate">
                  {ticket.issueDescription}
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={ticket.status} />
                </td>
                <td className="px-5 py-3.5">
                  <PriorityLabel priority={ticket.priority} />
                </td>
                <td className="px-5 py-3.5 text-ink-500 data-tag text-xs">
                  {new Date(ticket.createdAt).toLocaleDateString('vi-VN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
