import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, AlertTriangle, ArrowUpDown } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { WarehouseItem } from '../lib/types';
import { useAuth } from '../context/AuthContext';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
}

export function Warehouse() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [items, setItems] = useState<WarehouseItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [adjustingItem, setAdjustingItem] = useState<WarehouseItem | null>(null);
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustNote, setAdjustNote] = useState('');
  const [adjusting, setAdjusting] = useState(false);
  const [adjustError, setAdjustError] = useState<string | null>(null);

  function load() {
    setLoading(true);
    api
      .get('/api/v1/warehouse/items')
      .then((r) => setItems(r.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  const filtered = items.filter(
    (i) =>
      !search ||
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.sku.toLowerCase().includes(search.toLowerCase()),
  );

  async function submitAdjust(e: FormEvent) {
    e.preventDefault();
    if (!adjustingItem) return;
    setAdjustError(null);

    const qty = Number(adjustQty);
    if (!qty || isNaN(qty)) {
      setAdjustError('Vui lòng nhập số lượng khác 0 (dương = nhập kho, âm = xuất kho).');
      return;
    }

    setAdjusting(true);
    try {
      await api.patch(`/api/v1/warehouse/items/${adjustingItem.id}/adjust-stock`, {
        quantityChange: qty,
        note: adjustNote || undefined,
      });
      setAdjustingItem(null);
      setAdjustQty('');
      setAdjustNote('');
      load();
    } catch (err) {
      setAdjustError(getErrorMessage(err));
    } finally {
      setAdjusting(false);
    }
  }

  return (
    <div className="p-8 max-w-5xl">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">Kho linh kiện</h1>
          <p className="text-sm text-ink-500 mt-1">
            {items.length} linh kiện — bấm vào tên để xem chi tiết, ảnh, bảo hành, video
          </p>
        </div>
        {isAdmin && (
          <div className="flex items-center gap-2">
            <Link
              to="/pricing-catalog"
              className="text-sm font-medium text-teal-600 hover:text-teal-700 px-2"
            >
              Bảng giá dịch vụ →
            </Link>
            <Link
              to="/warehouse/new"
              className="flex items-center gap-2 bg-ink-900 hover:bg-ink-800 text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
            >
              <Plus size={16} />
              Thêm linh kiện
            </Link>
          </div>
        )}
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
          placeholder="Tìm tên hoặc mã SKU..."
          className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-ink-700/20 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        />
      </div>

      <div className="bg-white rounded-2xl border border-ink-700/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-700/10 text-left text-ink-500">
              <th className="px-5 py-3 font-medium">SKU</th>
              <th className="px-5 py-3 font-medium">Tên linh kiện</th>
              <th className="px-5 py-3 font-medium">Tồn kho</th>
              <th className="px-5 py-3 font-medium">Giá nhập</th>
              <th className="px-5 py-3 font-medium">Giá bán</th>
              {isAdmin && <th className="px-5 py-3 font-medium"></th>}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-ink-500">
                  Đang tải...
                </td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-ink-500">
                  Chưa có linh kiện nào.
                </td>
              </tr>
            )}
            {filtered.map((item) => {
              const isLow = item.quantityOnHand <= item.lowStockThreshold;
              return (
                <tr key={item.id} className="border-b border-ink-700/10 last:border-0 hover:bg-paper">
                  <td className="px-5 py-3.5 data-tag text-ink-700 text-xs">{item.sku}</td>
                  <td className="px-5 py-3.5 font-medium text-ink-900">
                    <Link to={`/warehouse/${item.id}`} className="hover:text-teal-600">
                      {item.name}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`data-tag flex items-center gap-1.5 ${
                        isLow ? 'text-amber-600 font-semibold' : 'text-ink-700'
                      }`}
                    >
                      {isLow && <AlertTriangle size={13} />}
                      {item.quantityOnHand} {item.unit || ''}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 data-tag text-ink-500">
                    {formatCurrency(item.costPrice)}
                  </td>
                  <td className="px-5 py-3.5 data-tag text-ink-900">
                    {formatCurrency(item.sellPrice)}
                  </td>
                  {isAdmin && (
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setAdjustingItem(item)}
                        className="flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700 ml-auto"
                      >
                        <ArrowUpDown size={13} />
                        Nhập/Xuất
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal dieu chinh ton kho */}
      {adjustingItem && (
        <div className="fixed inset-0 bg-ink-950/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h2 className="text-lg font-semibold text-ink-900 mb-1">{adjustingItem.name}</h2>
            <p className="text-xs text-ink-500 data-tag mb-4">
              Tồn hiện tại: {adjustingItem.quantityOnHand} {adjustingItem.unit}
            </p>

            <form onSubmit={submitAdjust} className="space-y-3">
              {adjustError && (
                <div className="text-xs text-danger-500 bg-danger-500/10 rounded-lg px-2.5 py-1.5">
                  {adjustError}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-1.5">
                  Số lượng (dương = nhập kho, âm = xuất kho)
                </label>
                <input
                  type="number"
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  placeholder="vd: 10 hoặc -2"
                  className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-1.5">
                  Ghi chú (tùy chọn)
                </label>
                <input
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  placeholder="vd: nhập hàng từ nhà cung cấp X"
                  className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={adjusting}
                  className="flex-1 bg-ink-900 text-white text-sm font-medium rounded-lg py-2 disabled:opacity-60"
                >
                  {adjusting ? 'Đang lưu...' : 'Xác nhận'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdjustingItem(null);
                    setAdjustError(null);
                  }}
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
