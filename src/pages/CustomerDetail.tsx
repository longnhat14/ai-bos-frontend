import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Wrench } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Customer, Ticket } from '../lib/types';
import { StatusBadge } from '../components/StatusBadge';

export function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', address: '', city: '', notes: '' });
  const [saving, setSaving] = useState(false);

  async function load() {
    const [customerRes, ticketsRes] = await Promise.all([
      api.get(`/api/v1/customers/${id}`),
      api.get('/api/v1/tickets'),
    ]);
    setCustomer(customerRes.data);
    // Backend chua co endpoint loc ticket theo customerId - loc phia client,
    // phu hop quy mo 1 tiem sua chua (giong nguyen tac da dung o cac trang khac).
    setTickets(ticketsRes.data.filter((t: Ticket) => t.customerId === id));
    setForm({
      fullName: customerRes.data.fullName,
      phone: customerRes.data.phone,
      email: customerRes.data.email || '',
      address: customerRes.data.address || '',
      city: customerRes.data.city || '',
      notes: customerRes.data.notes || '',
    });
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await api.patch(`/api/v1/customers/${id}`, {
        fullName: form.fullName,
        phone: form.phone,
        email: form.email || undefined,
        address: form.address || undefined,
        city: form.city || undefined,
        notes: form.notes || undefined,
      });
      setEditing(false);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !customer) {
    return <div className="p-8 text-sm text-ink-500">Đang tải...</div>;
  }

  return (
    <div className="p-8 max-w-3xl">
      <button
        onClick={() => navigate('/customers')}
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

      <div className="bg-white rounded-2xl border border-ink-700/10 p-5 mb-5">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-ink-900">{customer.fullName}</h1>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700"
            >
              <Pencil size={13} />
              Sửa thông tin
            </button>
          )}
        </div>

        {!editing ? (
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-ink-500 text-xs mb-0.5">Điện thoại</dt>
              <dd className="data-tag text-ink-900">{customer.phone}</dd>
            </div>
            <div>
              <dt className="text-ink-500 text-xs mb-0.5">Email</dt>
              <dd className="text-ink-900">{customer.email || '—'}</dd>
            </div>
            <div>
              <dt className="text-ink-500 text-xs mb-0.5">Địa chỉ</dt>
              <dd className="text-ink-900">{customer.address || '—'}</dd>
            </div>
            <div>
              <dt className="text-ink-500 text-xs mb-0.5">Khu vực</dt>
              <dd className="text-ink-900">
                {[customer.city, customer.country].filter(Boolean).join(', ') || '—'}
              </dd>
            </div>
            {customer.notes && (
              <div className="col-span-2">
                <dt className="text-ink-500 text-xs mb-0.5">Ghi chú</dt>
                <dd className="text-ink-900">{customer.notes}</dd>
              </div>
            )}
          </dl>
        ) : (
          <form onSubmit={handleSave} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Họ tên"
                className="rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Số điện thoại"
                className="rounded-lg border border-ink-700/20 px-3 py-2 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email"
                className="rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Địa chỉ"
                className="rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Thành phố"
                className="rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Ghi chú"
              rows={2}
              className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="text-sm bg-ink-900 text-white rounded-lg px-3.5 py-1.5 disabled:opacity-60"
              >
                {saving ? 'Đang lưu...' : 'Lưu'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="text-sm text-ink-500 px-3.5 py-1.5"
              >
                Hủy
              </button>
            </div>
          </form>
        )}
      </div>

      <section>
        <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3 flex items-center gap-1.5">
          <Wrench size={15} />
          Lịch sử sửa chữa ({tickets.length})
        </h2>
        <div className="bg-white rounded-2xl border border-ink-700/10 overflow-hidden">
          {tickets.length === 0 ? (
            <p className="px-5 py-6 text-sm text-ink-500">Chưa có ticket nào.</p>
          ) : (
            tickets.map((t, i) => (
              <Link
                key={t.id}
                to={`/tickets/${t.id}`}
                className={`flex items-center justify-between px-5 py-3.5 hover:bg-paper transition-colors ${
                  i !== tickets.length - 1 ? 'border-b border-ink-700/10' : ''
                }`}
              >
                <div>
                  <div className="text-sm font-medium data-tag text-ink-900">{t.ticketCode}</div>
                  <div className="text-xs text-ink-500 mt-0.5 truncate max-w-md">
                    {t.issueDescription}
                  </div>
                </div>
                <StatusBadge status={t.status} />
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
