import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Customer, Order, OrderItem, OrderStatus, WarehouseItem } from '../lib/types';
import { ORDER_STATUS_LABELS, ORDER_STATUS_TRANSITIONS } from '../lib/types';
import { OrderStatusBadge } from '../components/StatusBadge';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
}

export function ShopOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [warehouseItems, setWarehouseItems] = useState<WarehouseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [changingStatus, setChangingStatus] = useState(false);

  async function load() {
    const { data } = await api.get(`/api/v1/shop/orders/${id}`);
    setOrder(data);
    const [customerRes, itemsRes, warehouseRes] = await Promise.all([
      api.get(`/api/v1/customers/${data.customerId}`),
      api.get(`/api/v1/shop/orders/${id}/items`),
      api.get('/api/v1/warehouse/items'),
    ]);
    setCustomer(customerRes.data);
    setItems(itemsRes.data);
    setWarehouseItems(warehouseRes.data);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function changeStatus(status: OrderStatus) {
    setError(null);
    setChangingStatus(true);
    try {
      await api.patch(`/api/v1/shop/orders/${id}/status`, { status });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setChangingStatus(false);
    }
  }

  if (loading || !order) {
    return <div className="p-8 text-sm text-ink-500">Đang tải...</div>;
  }

  const nextStatuses = ORDER_STATUS_TRANSITIONS[order.status];

  return (
    <div className="p-8 max-w-2xl">
      <button
        onClick={() => navigate('/shop')}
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
        <div>
          <h1 className="text-2xl font-semibold text-ink-900 data-tag">{order.orderNumber}</h1>
          <p className="text-xs text-ink-500 mt-1">
            {new Date(order.createdAt).toLocaleDateString('vi-VN')}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      {nextStatuses.length > 0 && (
        <div className="flex items-center gap-2 mb-6">
          <span className="text-sm text-ink-500">Chuyển sang:</span>
          {nextStatuses.map((s) => (
            <button
              key={s}
              onClick={() => changeStatus(s)}
              disabled={changingStatus}
              className={`text-sm px-3.5 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-50 ${
                s === 'cancelled'
                  ? 'text-danger-500 hover:bg-danger-500/10'
                  : 'bg-ink-900 text-white hover:bg-ink-800'
              }`}
            >
              {ORDER_STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      )}

      {customer && (
        <div className="bg-white rounded-2xl border border-ink-700/10 p-5 mb-5">
          <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
            Khách hàng
          </h2>
          <Link to={`/customers/${customer.id}`} className="block hover:text-teal-600">
            <div className="text-sm font-medium text-ink-900">{customer.fullName}</div>
            <div className="text-sm text-ink-500 data-tag mt-0.5">{customer.phone}</div>
          </Link>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
        <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-4">
          Sản phẩm
        </h2>
        <div className="space-y-2.5 text-sm">
          {items.map((item) => {
            const product = warehouseItems.find((w) => w.id === item.inventoryItemId);
            return (
              <div key={item.id} className="flex justify-between">
                <span className="text-ink-700">
                  {product?.name || 'Sản phẩm'}{' '}
                  <span className="data-tag text-ink-500 text-xs">x{item.quantity}</span>
                </span>
                <span className="data-tag text-ink-900">
                  {formatCurrency(Number(item.unitPrice) * item.quantity)}
                </span>
              </div>
            );
          })}
          <div className="flex justify-between pt-2.5 border-t border-ink-700/10 text-base font-semibold">
            <span className="text-ink-900">Tổng cộng</span>
            <span className="data-tag text-teal-600">{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>
        {order.notes && (
          <p className="text-sm text-ink-500 mt-4 pt-4 border-t border-ink-700/10">
            <span className="font-medium text-ink-700">Ghi chú: </span>
            {order.notes}
          </p>
        )}
      </div>
    </div>
  );
}
