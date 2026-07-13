import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';

export function WarehouseItemCreate() {
  const navigate = useNavigate();
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('cái');
  const [quantityOnHand, setQuantityOnHand] = useState('0');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [costPrice, setCostPrice] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [warrantyMonths, setWarrantyMonths] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { data } = await api.post('/api/v1/warehouse/items', {
        sku,
        name,
        unit: unit || undefined,
        quantityOnHand: quantityOnHand ? Number(quantityOnHand) : undefined,
        lowStockThreshold: lowStockThreshold ? Number(lowStockThreshold) : undefined,
        costPrice: Number(costPrice),
        sellPrice: Number(sellPrice),
        warrantyMonths: warrantyMonths ? Number(warrantyMonths) : undefined,
        videoUrl: videoUrl || undefined,
      });
      // Dieu huong toi trang chi tiet (khong phai danh sach) de nguoi dung upload
      // anh ngay sau khi tao, khong can quay lai tim lai san pham vua tao.
      navigate(`/warehouse/${data.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-8 max-w-xl">
      <button
        onClick={() => navigate('/warehouse')}
        className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900 mb-5"
      >
        <ArrowLeft size={15} />
        Quay lại danh sách
      </button>

      <h1 className="text-2xl font-semibold text-ink-900 mb-6">Thêm linh kiện</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="text-sm text-danger-500 bg-danger-500/10 rounded-lg px-3 py-2">{error}</div>
        )}

        <div className="bg-white rounded-2xl border border-ink-700/10 p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Mã SKU</label>
              <input
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="RAM-8GB-DDR4"
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Đơn vị</label>
              <input
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1.5">Tên linh kiện</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="RAM 8GB DDR4"
              className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">
                Tồn kho ban đầu
              </label>
              <input
                type="number"
                value={quantityOnHand}
                onChange={(e) => setQuantityOnHand(e.target.value)}
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">
                Ngưỡng cảnh báo hết hàng
              </label>
              <input
                type="number"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Giá nhập</label>
              <input
                required
                type="number"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Giá bán</label>
              <input
                required
                type="number"
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">
                Bảo hành (tháng)
              </label>
              <input
                type="number"
                value={warrantyMonths}
                onChange={(e) => setWarrantyMonths(e.target.value)}
                placeholder="36"
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">
                Link video (tùy chọn)
              </label>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/..."
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-ink-900 hover:bg-ink-800 text-white text-sm font-medium rounded-lg py-3 transition-colors disabled:opacity-60"
        >
          {submitting ? 'Đang lưu...' : 'Lưu linh kiện'}
        </button>
      </form>
    </div>
  );
}
