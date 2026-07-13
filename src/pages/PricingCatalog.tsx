import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, Pencil } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { PriceCatalogEntry } from '../lib/types';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
}

export function PricingCatalog() {
  const [entries, setEntries] = useState<PriceCatalogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [skillCode, setSkillCode] = useState('');
  const [description, setDescription] = useState('');
  const [laborPrice, setLaborPrice] = useState('');
  const [newWarrantyMonths, setNewWarrantyMonths] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [editingEntry, setEditingEntry] = useState<PriceCatalogEntry | null>(null);
  const [editForm, setEditForm] = useState({ description: '', laborPrice: '', warrantyMonths: '' });
  const [editing, setEditing] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  function load() {
    setLoading(true);
    api
      .get('/api/v1/pricing/catalog')
      .then((r) => setEntries(r.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!skillCode.trim() || !description.trim() || !laborPrice) {
      setFormError('Vui lòng điền đủ Tên dịch vụ, Mô tả và Giá.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/api/v1/pricing/catalog', {
        skillCode: skillCode.trim(),
        description: description.trim(),
        laborPrice: Number(laborPrice),
        warrantyMonths: newWarrantyMonths ? Number(newWarrantyMonths) : undefined,
      });
      setSkillCode('');
      setDescription('');
      setLaborPrice('');
      setNewWarrantyMonths('');
      setShowForm(false);
      load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  function openEdit(entry: PriceCatalogEntry) {
    setEditingEntry(entry);
    setEditForm({
      description: entry.description,
      laborPrice: String(entry.laborPrice),
      warrantyMonths: entry.warrantyMonths != null ? String(entry.warrantyMonths) : '',
    });
    setEditError(null);
  }

  async function submitEdit(e: FormEvent) {
    e.preventDefault();
    if (!editingEntry) return;
    setEditError(null);

    if (!editForm.description.trim() || !editForm.laborPrice) {
      setEditError('Vui lòng điền đủ Mô tả và Giá.');
      return;
    }

    setEditing(true);
    try {
      await api.patch(`/api/v1/pricing/catalog/${editingEntry.id}`, {
        description: editForm.description.trim(),
        laborPrice: Number(editForm.laborPrice),
        warrantyMonths: editForm.warrantyMonths ? Number(editForm.warrantyMonths) : null,
      });
      setEditingEntry(null);
      load();
    } catch (err) {
      setEditError(getErrorMessage(err));
    } finally {
      setEditing(false);
    }
  }

  return (
    <div className="p-8 max-w-3xl">
      <Link
        to="/warehouse"
        className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900 mb-5"
      >
        <ArrowLeft size={15} />
        Quay lại Kho
      </Link>

      <header className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-semibold text-ink-900">Bảng giá dịch vụ</h1>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 bg-ink-900 hover:bg-ink-800 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
        >
          <Plus size={16} />
          Thêm mức giá
        </button>
      </header>
      <p className="text-sm text-ink-500 mb-6">
        Mỗi dịch vụ cần khai giá trước — AI Pricing chỉ gợi ý báo giá dựa trên đúng
        các mức giá đã khai ở đây, không tự đoán. Không cần gõ đúng tuyệt đối hoa/thường
        hay khoảng trắng — hệ thống tự nhận diện cùng 1 dịch vụ.
      </p>

      {error && (
        <div className="text-sm text-danger-500 bg-danger-500/10 rounded-lg px-3.5 py-2.5 mb-5">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-ink-700/10 p-5 mb-5 space-y-3"
        >
          {formError && (
            <div className="text-xs text-danger-500 bg-danger-500/10 rounded-lg px-2.5 py-1.5">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-700 mb-1.5">
                Tên dịch vụ
              </label>
              <input
                value={skillCode}
                onChange={(e) => setSkillCode(e.target.value)}
                placeholder="Sửa mainboard"
                className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <p className="text-[11px] text-ink-500 mt-1">
                Dùng để tự động gợi ý khi tạo ticket — không cần gõ chính xác hoa/thường.
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-700 mb-1.5">Mô tả</label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Sửa lỗi mainboard"
                className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-700 mb-1.5">
                Giá (đ)
              </label>
              <input
                type="number"
                value={laborPrice}
                onChange={(e) => setLaborPrice(e.target.value)}
                placeholder="300000"
                className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-700 mb-1.5">
                Bảo hành (tháng)
              </label>
              <input
                type="number"
                value={newWarrantyMonths}
                onChange={(e) => setNewWarrantyMonths(e.target.value)}
                placeholder="Để trống = không bảo hành"
                className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="text-sm bg-ink-900 text-white rounded-lg px-4 py-2 disabled:opacity-60"
          >
            {submitting ? 'Đang lưu...' : 'Lưu mức giá'}
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-ink-700/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-700/10 text-left text-ink-500">
              <th className="px-5 py-3 font-medium">Tên dịch vụ</th>
              <th className="px-5 py-3 font-medium">Mô tả</th>
              <th className="px-5 py-3 font-medium">Giá</th>
              <th className="px-5 py-3 font-medium">Bảo hành</th>
              <th className="px-5 py-3 font-medium"></th>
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
            {!loading && entries.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-ink-500">
                  Chưa có mức giá nào — AI Pricing sẽ không gợi ý được gì cho đến khi có ít nhất 1 dòng.
                </td>
              </tr>
            )}
            {entries.map((entry) => (
              <tr key={entry.id} className="border-b border-ink-700/10 last:border-0">
                <td className="px-5 py-3.5 text-ink-900 font-medium">{entry.skillCode}</td>
                <td className="px-5 py-3.5 text-ink-700">{entry.description}</td>
                <td className="px-5 py-3.5 data-tag text-ink-900 font-medium">
                  {formatCurrency(entry.laborPrice)}
                </td>
                <td className="px-5 py-3.5 text-ink-700">
                  {entry.warrantyMonths ? (
                    <span className="data-tag">{entry.warrantyMonths} tháng</span>
                  ) : (
                    <span className="text-ink-500 text-xs">Không bảo hành</span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    onClick={() => openEdit(entry)}
                    className="flex items-center gap-1.5 text-xs font-medium text-ink-500 hover:text-ink-900 ml-auto"
                  >
                    <Pencil size={13} />
                    Sửa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal sua muc gia */}
      {editingEntry && (
        <div className="fixed inset-0 bg-ink-950/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h2 className="text-lg font-semibold text-ink-900 mb-1">Sửa mức giá</h2>
            <p className="text-xs text-ink-500 mb-4">
              Tên dịch vụ: {editingEntry.skillCode} (không đổi được)
            </p>

            <form onSubmit={submitEdit} className="space-y-3">
              {editError && (
                <div className="text-xs text-danger-500 bg-danger-500/10 rounded-lg px-2.5 py-1.5">
                  {editError}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-1.5">Mô tả</label>
                <input
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-1.5">Giá (đ)</label>
                <input
                  type="number"
                  value={editForm.laborPrice}
                  onChange={(e) => setEditForm({ ...editForm, laborPrice: e.target.value })}
                  className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-1.5">
                  Bảo hành (tháng)
                </label>
                <input
                  type="number"
                  value={editForm.warrantyMonths}
                  onChange={(e) => setEditForm({ ...editForm, warrantyMonths: e.target.value })}
                  placeholder="Để trống = không bảo hành"
                  className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={editing}
                  className="flex-1 bg-ink-900 text-white text-sm font-medium rounded-lg py-2 disabled:opacity-60"
                >
                  {editing ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingEntry(null)}
                  className="text-sm text-ink-500 px-4"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
