import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldOff, ShieldCheck } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Customer, Ticket, Warranty } from '../lib/types';
import { WarrantyStatusBadge, computeWarrantyDisplayStatus } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export function WarrantyDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [warranty, setWarranty] = useState<Warranty | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [daysRemaining, setDaysRemaining] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showVoidForm, setShowVoidForm] = useState(false);
  const [voidReason, setVoidReason] = useState('');
  const [voiding, setVoiding] = useState(false);

  async function load() {
    const { data } = await api.get(`/api/v1/warranty/${id}`);
    setWarranty(data);
    const [customerRes, ticketRes, checkRes] = await Promise.all([
      api.get(`/api/v1/customers/${data.customerId}`),
      api.get(`/api/v1/tickets/${data.ticketId}`),
      api.get(`/api/v1/warranty/check/${data.ticketId}`),
    ]);
    setCustomer(customerRes.data);
    setTicket(ticketRes.data);
    setDaysRemaining(checkRes.data.daysRemaining);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleVoid(e: FormEvent) {
    e.preventDefault();
    if (!voidReason.trim()) return;
    setError(null);
    setVoiding(true);
    try {
      await api.patch(`/api/v1/warranty/${id}/void`, { reason: voidReason.trim() });
      setShowVoidForm(false);
      setVoidReason('');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setVoiding(false);
    }
  }

  if (loading || !warranty) {
    return <div className="p-8 text-sm text-ink-500">Đang tải...</div>;
  }

  const displayStatus = computeWarrantyDisplayStatus(warranty);

  return (
    <div className="p-8 max-w-2xl">
      <button
        onClick={() => navigate('/warranties')}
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
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold text-ink-900">
            {[warranty.deviceType, warranty.deviceModel].filter(Boolean).join(' — ') || 'Thiết bị'}
          </h1>
          <WarrantyStatusBadge status={displayStatus} />
        </div>
      </header>

      {displayStatus === 'active' && daysRemaining !== null && (
        <div className="flex items-center gap-2 bg-teal-500/10 text-teal-700 rounded-lg px-4 py-3 mb-5 text-sm">
          <ShieldCheck size={16} />
          Còn <span className="font-semibold data-tag">{daysRemaining}</span> ngày bảo hành
        </div>
      )}

      {isAdmin && displayStatus === 'active' && (
        <div className="mb-5">
          {!showVoidForm ? (
            <button
              onClick={() => setShowVoidForm(true)}
              className="flex items-center gap-1.5 text-sm text-danger-500 hover:underline"
            >
              <ShieldOff size={15} />
              Hủy bảo hành
            </button>
          ) : (
            <form onSubmit={handleVoid} className="bg-white rounded-2xl border border-ink-700/10 p-4 space-y-3">
              <label className="block text-sm font-medium text-ink-700">
                Lý do hủy bảo hành
              </label>
              <input
                value={voidReason}
                onChange={(e) => setVoidReason(e.target.value)}
                placeholder="vd: khách tự tháo máy, mất tem bảo hành"
                className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={voiding || !voidReason.trim()}
                  className="text-sm bg-danger-500 text-white rounded-lg px-3.5 py-1.5 disabled:opacity-50"
                >
                  {voiding ? 'Đang xử lý...' : 'Xác nhận hủy'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowVoidForm(false)}
                  className="text-sm text-ink-500 px-3.5 py-1.5"
                >
                  Hủy bỏ
                </button>
              </div>
            </form>
          )}
        </div>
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
          Chi tiết bảo hành
        </h2>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-ink-500 text-xs mb-0.5">Thời hạn</dt>
            <dd className="data-tag text-ink-900">{warranty.warrantyMonths} tháng</dd>
          </div>
          <div>
            <dt className="text-ink-500 text-xs mb-0.5">Bắt đầu</dt>
            <dd className="data-tag text-ink-900">
              {new Date(warranty.startDate).toLocaleDateString('vi-VN')}
            </dd>
          </div>
          <div>
            <dt className="text-ink-500 text-xs mb-0.5">Hết hạn</dt>
            <dd className="data-tag text-ink-900">
              {new Date(warranty.endDate).toLocaleDateString('vi-VN')}
            </dd>
          </div>
          {warranty.notes && (
            <div className="col-span-2">
              <dt className="text-ink-500 text-xs mb-0.5">Ghi chú</dt>
              <dd className="text-ink-900">{warranty.notes}</dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}
