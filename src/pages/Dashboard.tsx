import { useEffect, useState } from 'react';
import {
  Ticket,
  CheckCircle2,
  PackageX,
  ShoppingBag,
  Wallet,
  TrendingUp,
  Star,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface Overview {
  openTickets: number;
  closedTicketsToday: number;
  lowStockItemsCount: number;
  pendingOrders: number;
  revenueToday: number;
  revenueThisMonth: number;
}

interface TechnicianWorkload {
  technicianId: string;
  fullName: string;
  isAvailable: boolean;
  rating: number;
  openTicketsCount: number;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
}

function KpiCard({
  icon: Icon,
  label,
  value,
  accent = false,
}: {
  icon: typeof Ticket;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${
          accent ? 'bg-teal-500/15 text-teal-600' : 'bg-ink-900/5 text-ink-700'
        }`}
      >
        <Icon size={18} strokeWidth={2.2} />
      </div>
      <div className="text-2xl font-semibold text-ink-900 data-tag">{value}</div>
      <div className="text-sm text-ink-500 mt-0.5">{label}</div>
    </div>
  );
}

export function Dashboard() {
  const { user } = useAuth();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [workload, setWorkload] = useState<TechnicianWorkload[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const requests: Promise<any>[] = [
        api.get('/api/v1/dashboard/technician-workload').then((r) => setWorkload(r.data)),
      ];

      // Chi Admin duoc goi endpoint doanh thu - Technician se nhan 403, bo qua yen lang
      if (user?.role === 'admin') {
        requests.push(
          api.get('/api/v1/dashboard/overview').then((r) => setOverview(r.data)),
        );
      }

      await Promise.allSettled(requests);
      setLoading(false);
    }
    load();
  }, [user]);

  return (
    <div className="p-8 max-w-6xl">
      <header className="mb-7">
        <h1 className="text-2xl font-semibold text-ink-900">Chào {user?.fullName?.split(' ').pop()}</h1>
        <p className="text-sm text-ink-500 mt-1">Tổng quan hoạt động hôm nay</p>
      </header>

      {loading && <div className="text-sm text-ink-500">Đang tải...</div>}

      {!loading && user?.role !== 'admin' && !overview && (
        <div className="text-sm text-ink-500 bg-white border border-ink-700/10 rounded-xl px-4 py-3 mb-6">
          Số liệu doanh thu chỉ Admin xem được. Bạn có thể xem khối lượng công việc bên dưới.
        </div>
      )}

      {overview && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <KpiCard icon={Ticket} label="Ticket đang mở" value={String(overview.openTickets)} accent />
          <KpiCard
            icon={CheckCircle2}
            label="Đã đóng hôm nay"
            value={String(overview.closedTicketsToday)}
          />
          <KpiCard
            icon={PackageX}
            label="Linh kiện sắp hết"
            value={String(overview.lowStockItemsCount)}
          />
          <KpiCard icon={ShoppingBag} label="Đơn hàng chờ" value={String(overview.pendingOrders)} />
          <KpiCard icon={Wallet} label="Doanh thu hôm nay" value={formatCurrency(overview.revenueToday)} accent />
          <KpiCard
            icon={TrendingUp}
            label="Doanh thu tháng này"
            value={formatCurrency(overview.revenueThisMonth)}
          />
        </div>
      )}

      <section>
        <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
          Khối lượng công việc kỹ thuật viên
        </h2>
        <div className="bg-white rounded-2xl border border-ink-700/10 overflow-hidden">
          {workload.length === 0 && !loading && (
            <div className="px-5 py-6 text-sm text-ink-500">Chưa có kỹ thuật viên nào.</div>
          )}
          {workload.map((tech, i) => (
            <div
              key={tech.technicianId}
              className={`flex items-center justify-between px-5 py-3.5 ${
                i !== workload.length - 1 ? 'border-b border-ink-700/10' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-2 h-2 rounded-full ${
                    tech.isAvailable ? 'bg-teal-500' : 'bg-ink-300'
                  }`}
                />
                <span className="text-sm font-medium text-ink-900">{tech.fullName}</span>
                <span className="flex items-center gap-1 text-xs text-ink-500">
                  <Star size={12} fill="currentColor" />
                  {Number(tech.rating).toFixed(1)}
                </span>
              </div>
              <span className="text-sm data-tag text-ink-700">
                {tech.openTicketsCount} ticket đang xử lý
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
