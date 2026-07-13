import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, UserPlus } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Customer, WarehouseItem } from '../lib/types';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
}

interface CartLine {
  inventoryItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  maxQuantity: number;
}

export function ShopOrderCreate() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');

  const [warehouseItems, setWarehouseItems] = useState<WarehouseItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [selectedQty, setSelectedQty] = useState('1');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [notes, setNotes] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/api/v1/customers').then((r) => setCustomers(r.data));
    api.get('/api/v1/warehouse/items').then((r) => setWarehouseItems(r.data));
  }, []);

  const matchedCustomers = customerSearch
    ? customers.filter(
        (c) => c.phone.includes(customerSearch) || c.fullName.toLowerCase().includes(customerSearch.toLowerCase()),
      )
    : [];

  async function createCustomer() {
    setError(null);
    if (!newCustomerName.trim() || !newCustomerPhone.trim()) {
      setError('Vui lòng nhập đủ Họ tên và Số điện thoại.');
      return;
    }
    try {
      const { data } = await api.post('/api/v1/customers', {
        fullName: newCustomerName.trim(),
        phone: newCustomerPhone.trim(),
      });
      setCustomers((prev) => [...prev, data]);
      setSelectedCustomerId(data.id);
      setShowNewCustomer(false);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  function addToCart() {
    if (!selectedItemId) return;
    const item = warehouseItems.find((w) => w.id === selectedItemId);
    if (!item) return;
    const qty = Number(selectedQty) || 1;

    setCart((prev) => {
      const existing = prev.find((l) => l.inventoryItemId === item.id);
      if (existing) {
        return prev.map((l) =>
          l.inventoryItemId === item.id ? { ...l, quantity: l.quantity + qty } : l,
        );
      }
      return [
        ...prev,
        {
          inventoryItemId: item.id,
          name: item.name,
          quantity: qty,
          unitPrice: item.sellPrice,
          maxQuantity: item.quantityOnHand,
        },
      ];
    });
    setSelectedItemId('');
    setSelectedQty('1');
  }

  function removeFromCart(inventoryItemId: string) {
    setCart((prev) => prev.filter((l) => l.inventoryItemId !== inventoryItemId));
  }

  const total = cart.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!selectedCustomerId) {
      setError('Vui lòng chọn hoặc tạo khách hàng trước.');
      return;
    }
    if (cart.length === 0) {
      setError('Vui lòng thêm ít nhất 1 sản phẩm vào đơn hàng.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/api/v1/shop/orders', {
        customerId: selectedCustomerId,
        items: cart.map((l) => ({ inventoryItemId: l.inventoryItemId, quantity: l.quantity })),
        notes: notes || undefined,
      });
      navigate(`/shop/${data.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

  return (
    <div className="p-8 max-w-2xl">
      <button
        onClick={() => navigate('/shop')}
        className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900 mb-5"
      >
        <ArrowLeft size={15} />
        Quay lại danh sách
      </button>

      <h1 className="text-2xl font-semibold text-ink-900 mb-6">Tạo đơn hàng mới</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="text-sm text-danger-500 bg-danger-500/10 rounded-lg px-3 py-2">{error}</div>
        )}

        <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
          <label className="block text-sm font-medium text-ink-700 mb-2">Khách hàng</label>

          {selectedCustomer ? (
            <div className="flex items-center justify-between bg-teal-500/10 rounded-lg px-3.5 py-2.5">
              <div>
                <div className="text-sm font-medium text-ink-900">{selectedCustomer.fullName}</div>
                <div className="text-xs text-ink-500 data-tag">{selectedCustomer.phone}</div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                className="text-xs text-ink-500 hover:text-danger-500"
              >
                Đổi
              </button>
            </div>
          ) : (
            <>
              <input
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Tìm theo số điện thoại hoặc tên..."
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              {matchedCustomers.length > 0 && (
                <div className="mt-2 border border-ink-700/10 rounded-lg divide-y divide-ink-700/10 max-h-40 overflow-y-auto">
                  {matchedCustomers.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setSelectedCustomerId(c.id)}
                      className="w-full text-left px-3.5 py-2 text-sm hover:bg-paper"
                    >
                      <span className="font-medium text-ink-900">{c.fullName}</span>{' '}
                      <span className="text-ink-500 data-tag text-xs">{c.phone}</span>
                    </button>
                  ))}
                </div>
              )}

              {!showNewCustomer ? (
                <button
                  type="button"
                  onClick={() => {
                    setNewCustomerName(customerSearch);
                    setShowNewCustomer(true);
                  }}
                  className="flex items-center gap-1.5 text-sm text-teal-600 hover:text-teal-700 mt-3"
                >
                  <UserPlus size={15} />
                  {customerSearch && matchedCustomers.length === 0
                    ? `Không tìm thấy — tạo khách hàng mới "${customerSearch}"`
                    : 'Tạo khách hàng mới'}
                </button>
              ) : (
                <div className="mt-3 space-y-2 bg-paper rounded-lg p-3">
                  <input
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    placeholder="Họ tên khách hàng"
                    className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <input
                    value={newCustomerPhone}
                    onChange={(e) => setNewCustomerPhone(e.target.value)}
                    placeholder="Số điện thoại"
                    className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={createCustomer}
                      className="text-sm bg-ink-900 text-white rounded-lg px-3 py-1.5"
                    >
                      Lưu khách hàng
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNewCustomer(false)}
                      className="text-sm text-ink-500 px-3 py-1.5"
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
          <label className="block text-sm font-medium text-ink-700 mb-3">Sản phẩm</label>

          <div className="flex gap-2 mb-4">
            <select
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              className="flex-1 text-sm rounded-lg border border-ink-700/20 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">Chọn sản phẩm...</option>
              {warehouseItems.map((w) => (
                <option key={w.id} value={w.id} disabled={w.quantityOnHand <= 0}>
                  {w.name} — {formatCurrency(w.sellPrice)} (còn {w.quantityOnHand})
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              value={selectedQty}
              onChange={(e) => setSelectedQty(e.target.value)}
              className="w-16 text-sm rounded-lg border border-ink-700/20 px-2 py-2 data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="button"
              onClick={addToCart}
              disabled={!selectedItemId}
              className="flex items-center gap-1 text-sm bg-ink-900 text-white rounded-lg px-3 disabled:opacity-40"
            >
              <Plus size={15} />
              Thêm
            </button>
          </div>

          {cart.length === 0 ? (
            <p className="text-sm text-ink-500">Chưa có sản phẩm nào trong đơn.</p>
          ) : (
            <div className="space-y-2">
              {cart.map((line) => (
                <div key={line.inventoryItemId} className="flex items-center justify-between text-sm">
                  <span className="text-ink-700">
                    {line.name} <span className="data-tag text-ink-500 text-xs">x{line.quantity}</span>
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="data-tag text-ink-900">
                      {formatCurrency(line.unitPrice * line.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(line.inventoryItemId)}
                      className="text-ink-500 hover:text-danger-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
              <div className="flex justify-between text-sm font-semibold pt-2 border-t border-ink-700/10">
                <span>Tổng cộng</span>
                <span className="data-tag text-teal-600">{formatCurrency(total)}</span>
              </div>
            </div>
          )}

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ghi chú (tùy chọn)"
            rows={2}
            className="w-full mt-4 rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-ink-900 hover:bg-ink-800 text-white text-sm font-medium rounded-lg py-3 transition-colors disabled:opacity-60"
        >
          {submitting ? 'Đang tạo...' : 'Tạo đơn hàng'}
        </button>
      </form>
    </div>
  );
}
