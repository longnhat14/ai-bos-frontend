import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import { SkillMultiSelect } from '../components/SkillMultiSelect';
import type { Customer, PriceCatalogEntry, TicketPriority } from '../lib/types';
import { PRIORITY_LABELS } from '../lib/types';

export function TicketCreate() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');

  const [issueDescription, setIssueDescription] = useState('');
  const [deviceType, setDeviceType] = useState('');
  const [deviceModel, setDeviceModel] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('normal');
  // CHI cho chon tu Bang gia dich vu da co (khong go tu do them moi) - dam bao
  // moi ticket tao ra deu co dich vu da duoc dinh gia, AI Pricing luon tinh duoc.
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [serviceOptions, setServiceOptions] = useState<PriceCatalogEntry[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/api/v1/customers').then((r) => setCustomers(r.data));
    api.get('/api/v1/pricing/catalog').then((r) => setServiceOptions(r.data));
  }, []);

  const matchedCustomers = customerSearch
    ? customers.filter(
        (c) => c.phone.includes(customerSearch) || c.fullName.toLowerCase().includes(customerSearch.toLowerCase()),
      )
    : [];

  const [customerError, setCustomerError] = useState<string | null>(null);
  const [creatingCustomer, setCreatingCustomer] = useState(false);

  async function createCustomer() {
    setCustomerError(null);

    // TRUOC DAY: neu thieu 1 trong 2 truong, ham "return" am tham - nguoi dung
    // bam nut nhung KHONG THAY GI XAY RA, tuong nham la loi. Gio bao ro rang.
    if (!newCustomerName.trim() || !newCustomerPhone.trim()) {
      setCustomerError('Vui lòng nhập đủ Họ tên và Số điện thoại.');
      return;
    }

    setCreatingCustomer(true);
    try {
      const { data } = await api.post('/api/v1/customers', {
        fullName: newCustomerName.trim(),
        phone: newCustomerPhone.trim(),
      });
      setCustomers((prev) => [...prev, data]);
      setSelectedCustomerId(data.id);
      setShowNewCustomer(false);
    } catch (err: any) {
      // TRUOC DAY: loi API (vd sai dinh dang, mat mang) bi "nuot" hoan toan,
      // nguoi dung khong thay bat ky phan hoi nao. Gio hien ro thong bao that.
      setCustomerError(getErrorMessage(err));
    } finally {
      setCreatingCustomer(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!selectedCustomerId) {
      setError('Vui lòng chọn hoặc tạo khách hàng trước.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/api/v1/tickets', {
        customerId: selectedCustomerId,
        issueDescription,
        deviceType: deviceType || undefined,
        deviceModel: deviceModel || undefined,
        priority,
        skillRequired: selectedSkills.length > 0 ? selectedSkills : undefined,
      });
      navigate(`/tickets/${data.id}`);
    } catch (err: any) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

  return (
    <div className="p-8 max-w-2xl">
      <button
        onClick={() => navigate('/tickets')}
        className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900 mb-5"
      >
        <ArrowLeft size={15} />
        Quay lại danh sách
      </button>

      <h1 className="text-2xl font-semibold text-ink-900 mb-6">Tạo ticket mới</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="text-sm text-danger-500 bg-danger-500/10 rounded-lg px-3 py-2">{error}</div>
        )}

        {/* Chon khach hang */}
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

              {customerSearch && matchedCustomers.length === 0 && !showNewCustomer && (
                <p className="text-xs text-ink-500 mt-2">
                  Không tìm thấy khách hàng nào khớp — bấm bên dưới để tạo mới.
                </p>
              )}

              {!showNewCustomer ? (
                <button
                  type="button"
                  onClick={() => {
                    // Tu dong dien ten khach da go o o tim kiem vao form tao moi -
                    // giam thao tac thua, tranh nham lan giua 2 o giong nhau.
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
                  {customerError && (
                    <div className="text-xs text-danger-500 bg-danger-500/10 rounded-lg px-2.5 py-1.5">
                      {customerError}
                    </div>
                  )}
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
                      disabled={creatingCustomer}
                      className="text-sm bg-ink-900 text-white rounded-lg px-3 py-1.5 disabled:opacity-60"
                    >
                      {creatingCustomer ? 'Đang lưu...' : 'Lưu khách hàng'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewCustomer(false);
                        setCustomerError(null);
                      }}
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

        {/* Thong tin ticket */}
        <div className="bg-white rounded-2xl border border-ink-700/10 p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1.5">Mô tả lỗi</label>
            <textarea
              required
              rows={3}
              value={issueDescription}
              onChange={(e) => setIssueDescription(e.target.value)}
              placeholder="Khách mô tả máy bị lỗi gì..."
              className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Loại thiết bị</label>
              <input
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value)}
                placeholder="laptop, desktop..."
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Model</label>
              <input
                value={deviceModel}
                onChange={(e) => setDeviceModel(e.target.value)}
                placeholder="Dell XPS 13..."
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Ưu tiên</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Dịch vụ cần</label>
              <SkillMultiSelect
                options={serviceOptions}
                value={selectedSkills}
                onChange={setSelectedSkills}
              />
              <p className="text-[11px] text-ink-500 mt-1">
                Chỉ chọn được dịch vụ đã có giá — chưa có thì vào "Bảng giá dịch vụ" thêm trước.
              </p>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-ink-900 hover:bg-ink-800 text-white text-sm font-medium rounded-lg py-3 transition-colors disabled:opacity-60"
        >
          {submitting ? 'Đang tạo...' : 'Tạo ticket'}
        </button>
      </form>
    </div>
  );
}
