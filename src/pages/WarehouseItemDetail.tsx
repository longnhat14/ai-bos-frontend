import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Trash2, Video, ShieldCheck, Pencil } from 'lucide-react';
import { api, getErrorMessage, getWarehouseImageUrl } from '../lib/api';
import type { WarehouseItem, WarehouseItemImage } from '../lib/types';
import { useAuth } from '../context/AuthContext';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
}

export function WarehouseItemDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [item, setItem] = useState<WarehouseItem | null>(null);
  const [images, setImages] = useState<WarehouseItemImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    unit: '',
    lowStockThreshold: '',
    costPrice: '',
    sellPrice: '',
    warrantyMonths: '',
    videoUrl: '',
  });
  const [saving, setSaving] = useState(false);

  async function load() {
    const [itemRes, imagesRes] = await Promise.all([
      api.get(`/api/v1/warehouse/items/${id}`),
      api.get(`/api/v1/warehouse/items/${id}/images`),
    ]);
    setItem(itemRes.data);
    setImages(imagesRes.data);
    setEditForm({
      name: itemRes.data.name,
      unit: itemRes.data.unit || '',
      lowStockThreshold: String(itemRes.data.lowStockThreshold),
      costPrice: String(itemRes.data.costPrice),
      sellPrice: String(itemRes.data.sellPrice),
      warrantyMonths: itemRes.data.warrantyMonths != null ? String(itemRes.data.warrantyMonths) : '',
      videoUrl: itemRes.data.videoUrl || '',
    });
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      // Upload TUNG anh mot (backend nhan 1 file/request) - cho phep chon nhieu
      // anh cung luc tu trinh duyet, frontend tu lap lai goi API cho tung file.
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);
        await api.post(`/api/v1/warehouse/items/${id}/images`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      const { data } = await api.get(`/api/v1/warehouse/items/${id}/images`);
      setImages(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleDeleteImage(imageId: string) {
    setError(null);
    try {
      await api.delete(`/api/v1/warehouse/items/${id}/images/${imageId}`);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function submitEdit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await api.patch(`/api/v1/warehouse/items/${id}`, {
        name: editForm.name.trim(),
        unit: editForm.unit || undefined,
        lowStockThreshold: editForm.lowStockThreshold ? Number(editForm.lowStockThreshold) : undefined,
        costPrice: editForm.costPrice ? Number(editForm.costPrice) : undefined,
        sellPrice: editForm.sellPrice ? Number(editForm.sellPrice) : undefined,
        warrantyMonths: editForm.warrantyMonths ? Number(editForm.warrantyMonths) : undefined,
        videoUrl: editForm.videoUrl || undefined,
      });
      setEditing(false);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !item) {
    return <div className="p-8 text-sm text-ink-500">Đang tải...</div>;
  }

  return (
    <div className="p-8 max-w-3xl">
      <button
        onClick={() => navigate('/warehouse')}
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
          <div>
            <h1 className="text-xl font-semibold text-ink-900">{item.name}</h1>
            <p className="text-xs text-ink-500 data-tag mt-0.5">{item.sku}</p>
          </div>
          {isAdmin && !editing && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700"
            >
              <Pencil size={13} />
              Sửa
            </button>
          )}
        </div>

        {!editing ? (
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-ink-500 text-xs mb-0.5">Tồn kho</dt>
              <dd className="data-tag text-ink-900">
                {item.quantityOnHand} {item.unit}
              </dd>
            </div>
            <div>
              <dt className="text-ink-500 text-xs mb-0.5">Giá bán</dt>
              <dd className="data-tag text-ink-900 font-medium">{formatCurrency(item.sellPrice)}</dd>
            </div>
            <div>
              <dt className="text-ink-500 text-xs mb-0.5 flex items-center gap-1">
                <ShieldCheck size={12} />
                Bảo hành
              </dt>
              <dd className="text-ink-900">
                {item.warrantyMonths ? `${item.warrantyMonths} tháng` : 'Chưa khai báo'}
              </dd>
            </div>
            <div>
              <dt className="text-ink-500 text-xs mb-0.5 flex items-center gap-1">
                <Video size={12} />
                Video
              </dt>
              <dd className="text-ink-900">
                {item.videoUrl ? (
                  <a
                    href={item.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-600 hover:underline"
                  >
                    Xem video
                  </a>
                ) : (
                  'Chưa có'
                )}
              </dd>
            </div>
          </dl>
        ) : (
          <form onSubmit={submitEdit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="Tên linh kiện"
                className="rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                value={editForm.unit}
                onChange={(e) => setEditForm({ ...editForm, unit: e.target.value })}
                placeholder="Đơn vị"
                className="rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="number"
                value={editForm.costPrice}
                onChange={(e) => setEditForm({ ...editForm, costPrice: e.target.value })}
                placeholder="Giá nhập"
                className="rounded-lg border border-ink-700/20 px-3 py-2 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="number"
                value={editForm.sellPrice}
                onChange={(e) => setEditForm({ ...editForm, sellPrice: e.target.value })}
                placeholder="Giá bán"
                className="rounded-lg border border-ink-700/20 px-3 py-2 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="number"
                value={editForm.lowStockThreshold}
                onChange={(e) => setEditForm({ ...editForm, lowStockThreshold: e.target.value })}
                placeholder="Ngưỡng cảnh báo"
                className="rounded-lg border border-ink-700/20 px-3 py-2 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="number"
                value={editForm.warrantyMonths}
                onChange={(e) => setEditForm({ ...editForm, warrantyMonths: e.target.value })}
                placeholder="Bảo hành (tháng)"
                className="rounded-lg border border-ink-700/20 px-3 py-2 text-sm data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="url"
                value={editForm.videoUrl}
                onChange={(e) => setEditForm({ ...editForm, videoUrl: e.target.value })}
                placeholder="Link video"
                className="col-span-2 rounded-lg border border-ink-700/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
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
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide">
            Hình ảnh ({images.length})
          </h2>
          {isAdmin && (
            <label className="flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700 cursor-pointer">
              <ImagePlus size={14} />
              {uploading ? 'Đang tải lên...' : 'Thêm ảnh'}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageUpload}
                disabled={uploading}
              />
            </label>
          )}
        </div>

        {images.length === 0 ? (
          <div className="bg-white rounded-2xl border border-ink-700/10 px-5 py-8 text-center text-sm text-ink-500">
            Chưa có ảnh nào.
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            {images.map((img) => (
              <div key={img.id} className="relative group aspect-square rounded-xl overflow-hidden border border-ink-700/10">
                <img
                  src={getWarehouseImageUrl(img.filePath)}
                  alt={img.fileName}
                  className="w-full h-full object-cover"
                />
                {isAdmin && (
                  <button
                    onClick={() => handleDeleteImage(img.id)}
                    className="absolute top-1.5 right-1.5 bg-ink-950/70 text-white rounded-lg p-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-danger-500"
                    title="Xóa ảnh"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
