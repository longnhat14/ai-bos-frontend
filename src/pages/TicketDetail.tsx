import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  UserCheck,
  Wallet,
  Stethoscope,
  Paperclip,
  Upload,
  Receipt,
  Package,
} from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Customer, Invoice, Ticket, TicketAttachment, TicketPart, TicketStatus, WarehouseItem } from '../lib/types';
import { STATUS_LABELS, STATUS_TRANSITIONS } from '../lib/types';
import { StatusBadge, PriorityLabel } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

interface DispatcherSuggestion {
  technicianId: string;
  fullName: string;
  totalScore: number;
  isAvailable: boolean;
  openTicketsCount: number;
}

interface PricingSuggestion {
  laborBreakdown: { skillCode: string; description: string; laborPrice: number }[];
  laborTotal: number;
  partsAmount: number;
  suggestedTotal: number;
  missingSkills: string[];
}

interface DiagnosticResult {
  probableCauses: { cause: string; probability: number; suggestedAction: string }[];
  recommendedPartsToPrepare: string[];
  fromCache: boolean;
  note: string;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
}

export function TicketDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [attachments, setAttachments] = useState<TicketAttachment[]>([]);
  const [loading, setLoading] = useState(true);

  const [dispatcherSuggestions, setDispatcherSuggestions] = useState<DispatcherSuggestion[] | null>(
    null,
  );
  const [dispatcherLoading, setDispatcherLoading] = useState(false);

  const [pricingSuggestion, setPricingSuggestion] = useState<PricingSuggestion | null>(null);
  const [pricingLoading, setPricingLoading] = useState(false);
  const [manualQuote, setManualQuote] = useState('');

  const [diagnostic, setDiagnostic] = useState<DiagnosticResult | null>(null);
  const [diagnosticLoading, setDiagnosticLoading] = useState(false);
  const [selectedCauseIndex, setSelectedCauseIndex] = useState<number | null>(null);
  const [findingNote, setFindingNote] = useState('');
  const [confirmingDiagnosis, setConfirmingDiagnosis] = useState(false);
  const [confirmSuccess, setConfirmSuccess] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);

  // Hoa don - CHI tu dong sinh khi ticket dong VA da co finalPrice (xem
  // InvoiceEventHandler o backend). Neu dong ma chua tung bao gia, khong tu
  // dong co hoa don - can kiem tra va cho phep tao thu cong.
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [invoiceChecked, setInvoiceChecked] = useState(false);
  const [manualInvoicePrice, setManualInvoicePrice] = useState('');
  const [creatingInvoice, setCreatingInvoice] = useState(false);

  // Linh kien da dung cho ticket - CHI them duoc sau khi da bat dau xu ly (khong
  // phai luc tao ticket, vi luc do chua biet can linh kien gi - xem giai thich
  // da trao doi voi nguoi dung). Ca Admin va Technician deu dung duoc (cong viec
  // hang ngay khi sua chua that su).
  const [usedParts, setUsedParts] = useState<TicketPart[]>([]);
  const [warehouseItems, setWarehouseItems] = useState<WarehouseItem[]>([]);
  const [selectedPartId, setSelectedPartId] = useState('');
  const [partQuantity, setPartQuantity] = useState('1');
  const [addingPart, setAddingPart] = useState(false);

  // State loi DUNG CHUNG cho moi hanh dong tren trang nay - truoc day cac ham
  // goi API (doi trang thai, gan KTV, ap dung bao gia...) KHONG co try/catch,
  // neu API loi (vd het phien dang nhap, mat mang, 403 do phan quyen) nguoi dung
  // se KHONG THAY GI XAY RA khi bam nut - giong dung loi da gap voi "Luu khach hang".
  const [actionError, setActionError] = useState<string | null>(null);

  async function loadTicket() {
    const { data } = await api.get(`/api/v1/tickets/${id}`);
    setTicket(data);
    const [customerRes, attachmentsRes, partsRes, warehouseRes] = await Promise.all([
      api.get(`/api/v1/customers/${data.customerId}`),
      api.get(`/api/v1/tickets/${id}/attachments`),
      api.get(`/api/v1/warehouse/tickets/${id}/parts`),
      api.get('/api/v1/warehouse/items'),
    ]);
    setCustomer(customerRes.data);
    setAttachments(attachmentsRes.data);
    setUsedParts(partsRes.data);
    setWarehouseItems(warehouseRes.data);
    setLoading(false);

    // CHI can kiem tra hoa don khi ticket da dong - cac trang thai khac chac
    // chan chua co hoa don (backend chi tao khi dong ticket).
    if (data.status === 'closed') {
      try {
        const { data: invoiceData } = await api.get(`/api/v1/invoices/by-ticket/${id}`);
        setInvoice(invoiceData);
      } catch {
        setInvoice(null); // 404 - chua co hoa don, day la truong hop BINH THUONG can xu ly, khong phai loi
      } finally {
        setInvoiceChecked(true);
      }
    }
  }

  useEffect(() => {
    loadTicket();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function addPart() {
    if (!selectedPartId || !partQuantity) return;
    setActionError(null);
    setAddingPart(true);
    try {
      await api.post(`/api/v1/warehouse/tickets/${id}/parts`, {
        inventoryItemId: selectedPartId,
        quantity: Number(partQuantity),
      });
      setSelectedPartId('');
      setPartQuantity('1');
      await loadTicket();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setAddingPart(false);
    }
  }

  async function createManualInvoice() {
    if (!manualInvoicePrice) return;
    setActionError(null);
    setCreatingInvoice(true);
    try {
      const { data } = await api.post(`/api/v1/invoices/manual/${id}`, {
        finalPrice: Number(manualInvoicePrice),
      });
      setInvoice(data);
      setManualInvoicePrice('');
      await loadTicket(); // tai lai de cap nhat finalPrice cua ticket hien thi dung
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setCreatingInvoice(false);
    }
  }

  async function changeStatus(status: TicketStatus) {
    setActionError(null);
    try {
      await api.patch(`/api/v1/tickets/${id}/status`, { status });
      await loadTicket();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  async function loadDispatcherSuggestions() {
    setActionError(null);
    setDispatcherLoading(true);
    try {
      const { data } = await api.get(`/api/v1/dispatcher/suggest/${id}`);
      setDispatcherSuggestions(data);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setDispatcherLoading(false);
    }
  }

  async function assignTechnician(technicianId: string) {
    setActionError(null);
    try {
      await api.patch(`/api/v1/tickets/${id}/assign`, { technicianId });
      setDispatcherSuggestions(null);
      await loadTicket();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  async function loadPricingSuggestion() {
    setActionError(null);
    setPricingLoading(true);
    try {
      const { data } = await api.get(`/api/v1/pricing/suggest/${id}`);
      setPricingSuggestion(data);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setPricingLoading(false);
    }
  }

  async function applyQuote(price: number) {
    setActionError(null);
    try {
      await api.patch(`/api/v1/tickets/${id}/quote`, { quotedPrice: price });
      setPricingSuggestion(null);
      setManualQuote('');
      await loadTicket();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  async function loadDiagnostic() {
    setActionError(null);
    setDiagnosticLoading(true);
    setSelectedCauseIndex(null);
    setFindingNote('');
    setConfirmSuccess(null);
    try {
      const { data } = await api.get(`/api/v1/diagnostic/${id}`);
      setDiagnostic(data);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setDiagnosticLoading(false);
    }
  }

  async function confirmDiagnosisCause() {
    if (selectedCauseIndex === null || !findingNote.trim()) return;
    setActionError(null);
    setConfirmingDiagnosis(true);
    try {
      await api.post(`/api/v1/diagnostic/${id}/confirm`, {
        confirmedCauseIndex: selectedCauseIndex,
        actualFindingNote: findingNote.trim(),
      });
      setConfirmSuccess(
        'Đã lưu vào Knowledge Base — các chẩn đoán sau cho ticket tương tự sẽ chính xác hơn.',
      );
      setSelectedCauseIndex(null);
      setFindingNote('');
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setConfirmingDiagnosis(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setActionError(null);
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      await api.post(`/api/v1/tickets/${id}/attachments`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const { data } = await api.get(`/api/v1/tickets/${id}/attachments`);
      setAttachments(data);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  if (loading || !ticket) {
    return <div className="p-8 text-sm text-ink-500">Đang tải...</div>;
  }

  const nextStatuses = STATUS_TRANSITIONS[ticket.status];
  // Khop dung quy tac backend: chi ticket dang o trang thai "diagnosing" moi duoc
  // phep bao gia (assertTransition trong TicketsService.quote() chi cho phep
  // diagnosing -> quoted) - tranh nguoi dung bam roi gap loi 400 kho hieu.
  const canQuote = ticket.status === 'diagnosing';

  return (
    <div className="p-8 max-w-4xl">
      <button
        onClick={() => navigate('/tickets')}
        className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900 mb-5"
      >
        <ArrowLeft size={15} />
        Quay lại danh sách
      </button>

      <header className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1.5">
            <h1 className="text-2xl font-semibold text-ink-900 data-tag">{ticket.ticketCode}</h1>
            <StatusBadge status={ticket.status} />
          </div>
          <PriorityLabel priority={ticket.priority} />
        </div>
      </header>

      {actionError && (
        <div className="text-sm text-danger-500 bg-danger-500/10 rounded-lg px-3.5 py-2.5 mb-5">
          {actionError}
        </div>
      )}

      {/* Chuyen trang thai */}
      {nextStatuses.length > 0 && (
        <div className="flex items-center gap-2 mb-6">
          <span className="text-sm text-ink-500">Chuyển sang:</span>
          {nextStatuses.map((s) => (
            <button
              key={s}
              onClick={() => changeStatus(s)}
              className={`text-sm px-3.5 py-1.5 rounded-lg font-medium transition-colors ${
                s === 'cancelled'
                  ? 'text-danger-500 hover:bg-danger-500/10'
                  : 'bg-ink-900 text-white hover:bg-ink-800'
              }`}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 space-y-5">
          {/* Thong tin chinh */}
          <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
            <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
              Thông tin
            </h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-ink-500 mb-0.5">Mô tả lỗi</dt>
                <dd className="text-ink-900">{ticket.issueDescription}</dd>
              </div>
              {ticket.deviceType && (
                <div className="flex gap-8">
                  <div>
                    <dt className="text-ink-500 mb-0.5">Thiết bị</dt>
                    <dd className="text-ink-900">
                      {ticket.deviceType} {ticket.deviceModel}
                    </dd>
                  </div>
                </div>
              )}
              {ticket.skillRequired && ticket.skillRequired.length > 0 && (
                <div>
                  <dt className="text-ink-500 mb-1">Kỹ năng cần</dt>
                  <dd className="flex gap-1.5 flex-wrap">
                    {ticket.skillRequired.map((s) => (
                      <span
                        key={s}
                        className="text-xs data-tag bg-ink-900/5 text-ink-700 px-2 py-0.5 rounded-md"
                      >
                        {s}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* Linh kien da dung - THEM SAU khi bat dau xu ly, khong phai luc tao ticket
              (luc tao chua biet can linh kien gi). Mo cho ca Admin/Technician vi day
              la thao tac hang ngay khi sua chua that su. */}
          <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
            <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <Package size={15} />
              Linh kiện đã dùng
            </h2>

            {usedParts.length > 0 && (
              <div className="space-y-2 mb-3">
                {usedParts.map((part) => {
                  const item = warehouseItems.find((w) => w.id === part.inventoryItemId);
                  return (
                    <div key={part.id} className="flex items-center justify-between text-sm">
                      <span className="text-ink-700">
                        {item?.name || 'Linh kiện'}{' '}
                        <span className="text-ink-500 data-tag text-xs">x{part.quantity}</span>
                      </span>
                      <span className="data-tag text-ink-900">
                        {formatCurrency(Number(part.unitSellPrice) * part.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex gap-2">
              <select
                value={selectedPartId}
                onChange={(e) => setSelectedPartId(e.target.value)}
                className="flex-1 text-sm rounded-lg border border-ink-700/20 px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Chọn linh kiện...</option>
                {warehouseItems.map((w) => (
                  <option key={w.id} value={w.id} disabled={w.quantityOnHand <= 0}>
                    {w.name} (còn {w.quantityOnHand})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={partQuantity}
                onChange={(e) => setPartQuantity(e.target.value)}
                className="w-16 text-sm rounded-lg border border-ink-700/20 px-2 py-1.5 data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <button
                onClick={addPart}
                disabled={addingPart || !selectedPartId}
                className="text-xs bg-ink-900 text-white rounded-lg px-3 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {addingPart ? '...' : 'Thêm'}
              </button>
            </div>
          </div>

          {/* AI Diagnostic */}
          <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide flex items-center gap-1.5">
                <Stethoscope size={15} />
                AI Chẩn đoán
              </h2>
              <button
                onClick={loadDiagnostic}
                disabled={diagnosticLoading}
                className="flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700 disabled:opacity-50"
              >
                <Sparkles size={13} />
                {diagnosticLoading ? 'Đang phân tích...' : 'Gợi ý AI'}
              </button>
            </div>

            {diagnostic && (
              <div className="space-y-3">
                {diagnostic.probableCauses.map((cause, i) => (
                  <label
                    key={i}
                    className={`flex items-start gap-3 rounded-lg px-2.5 py-2 -mx-2.5 cursor-pointer transition-colors ${
                      selectedCauseIndex === i ? 'bg-teal-500/10' : 'hover:bg-paper'
                    }`}
                  >
                    <input
                      type="radio"
                      name="diagnosticCause"
                      checked={selectedCauseIndex === i}
                      onChange={() => setSelectedCauseIndex(i)}
                      className="mt-1 accent-teal-600"
                    />
                    <div className="flex-1 flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium text-ink-900">{cause.cause}</div>
                        <div className="text-xs text-ink-500 mt-0.5">{cause.suggestedAction}</div>
                      </div>
                      <span className="text-sm data-tag font-semibold text-teal-600 shrink-0">
                        {cause.probability}%
                      </span>
                    </div>
                  </label>
                ))}
                {diagnostic.recommendedPartsToPrepare.length > 0 && (
                  <div className="pt-2 border-t border-ink-700/10">
                    <span className="text-xs text-ink-500">Linh kiện nên chuẩn bị: </span>
                    <span className="text-xs text-ink-700 font-medium">
                      {diagnostic.recommendedPartsToPrepare.join(', ')}
                    </span>
                  </div>
                )}
                <p className="text-xs text-ink-500 italic pt-1">{diagnostic.note}</p>

                {/* Xac nhan nguyen nhan dung THUC TE - day la co che "hoc" chinh cua he
                    thong: khong phai AI tu hoc, ma la KTV xac nhan sau khi sua xong,
                    nap lai vao Knowledge Base de cac ticket tuong tu sau nay chinh xac hon. */}
                {selectedCauseIndex !== null && (
                  <div className="pt-3 border-t border-ink-700/10 space-y-2">
                    <label className="block text-xs font-medium text-ink-700">
                      Ghi chú thực tế sau khi kiểm tra
                    </label>
                    <textarea
                      value={findingNote}
                      onChange={(e) => setFindingNote(e.target.value)}
                      rows={2}
                      placeholder="vd: Đã kiểm tra, đúng là RAM lỏng chân, vệ sinh xong máy lên bình thường"
                      className="w-full rounded-lg border border-ink-700/20 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <button
                      onClick={confirmDiagnosisCause}
                      disabled={confirmingDiagnosis || !findingNote.trim()}
                      className="text-xs bg-ink-900 text-white rounded-lg px-3.5 py-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {confirmingDiagnosis ? 'Đang lưu...' : 'Xác nhận nguyên nhân đúng'}
                    </button>
                  </div>
                )}

                {confirmSuccess && (
                  <div className="text-xs text-teal-600 bg-teal-500/10 rounded-lg px-3 py-2">
                    {confirmSuccess}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Hoa don - CHI hien khi ticket da dong (cac trang thai khac chua the co hoa don) */}
          {ticket.status === 'closed' && invoiceChecked && (
            <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
              <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3 flex items-center gap-1.5">
                <Receipt size={15} />
                Hóa đơn
              </h2>

              {invoice ? (
                <Link
                  to={`/invoices/${invoice.id}`}
                  className="flex items-center justify-between bg-paper hover:bg-teal-500/10 rounded-lg px-3.5 py-2.5 transition-colors"
                >
                  <span className="text-sm font-medium data-tag text-ink-900">
                    {invoice.invoiceNumber}
                  </span>
                  <span className="text-sm data-tag text-teal-600 font-semibold">
                    {new Intl.NumberFormat('vi-VN').format(invoice.totalAmount)}đ
                  </span>
                </Link>
              ) : (
                <div>
                  <p className="text-sm text-amber-600 bg-amber-500/10 rounded-lg px-3 py-2 mb-3">
                    Chưa có hóa đơn — ticket đóng nhưng chưa từng được báo giá nên hệ thống
                    không tự tạo được.{isAdmin && ' Nhập giá cuối cùng để tạo hóa đơn thủ công.'}
                  </p>
                  {isAdmin && (
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={manualInvoicePrice}
                        onChange={(e) => setManualInvoicePrice(e.target.value)}
                        placeholder="Nhập giá cuối cùng"
                        className="flex-1 text-sm rounded-lg border border-ink-700/20 px-3 py-1.5 data-tag focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                      <button
                        onClick={createManualInvoice}
                        disabled={creatingInvoice || !manualInvoicePrice}
                        className="text-xs bg-ink-900 text-white rounded-lg px-3.5 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {creatingInvoice ? 'Đang tạo...' : 'Tạo hóa đơn'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* File dinh kem */}
          <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide flex items-center gap-1.5">
                <Paperclip size={15} />
                Ảnh đính kèm
              </h2>
              <label className="flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700 cursor-pointer">
                <Upload size={13} />
                {uploading ? 'Đang tải lên...' : 'Tải ảnh lên'}
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
            {attachments.length === 0 ? (
              <p className="text-sm text-ink-500">Chưa có ảnh nào.</p>
            ) : (
              <ul className="space-y-1.5">
                {attachments.map((a) => (
                  <li key={a.id} className="text-sm text-ink-700 flex items-center gap-2">
                    <Paperclip size={13} className="text-ink-500" />
                    {a.fileName}
                    <span className="text-xs text-ink-500 data-tag">
                      {(a.fileSize / 1024).toFixed(0)}KB
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="space-y-5">
          {/* Khach hang */}
          {customer && (
            <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
              <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
                Khách hàng
              </h2>
              <div className="text-sm font-medium text-ink-900">{customer.fullName}</div>
              <div className="text-sm text-ink-500 data-tag mt-0.5">{customer.phone}</div>
            </div>
          )}

          {/* AI Pricing */}
          <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
            <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <Wallet size={15} />
              Báo giá
            </h2>

            {ticket.quotedPrice ? (
              <div className="text-xl font-semibold text-ink-900 data-tag mb-3">
                {formatCurrency(ticket.quotedPrice)}
              </div>
            ) : (
              <p className="text-sm text-ink-500 mb-3">Chưa báo giá.</p>
            )}

            {/* Bao gia se tu dong chuyen trang thai ticket sang "Da bao gia" - theo
                dung quy tac backend, CHI thuc hien duoc khi ticket dang o trang thai
                "Dang chan doan". Neu chua dung buoc, huong dan ro thay vi de nut bam
                loi 400 kho hieu. */}
            {!canQuote && (
              <div className="text-xs text-amber-600 bg-amber-500/10 rounded-lg px-3 py-2 mb-3">
                Cần chuyển ticket sang trạng thái "Đang chẩn đoán" trước khi báo giá được.
              </div>
            )}

            <button
              onClick={loadPricingSuggestion}
              disabled={pricingLoading}
              className="flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700 mb-3 disabled:opacity-50"
            >
              <Sparkles size={13} />
              {pricingLoading ? 'Đang tính...' : 'Gợi ý AI'}
            </button>

            {pricingSuggestion && (
              <div className="bg-paper rounded-lg p-3 space-y-2 mb-3">
                {pricingSuggestion.laborBreakdown.map((item) => (
                  <div key={item.skillCode} className="flex justify-between text-xs">
                    <span className="text-ink-700">{item.description}</span>
                    <span className="data-tag text-ink-900">{formatCurrency(item.laborPrice)}</span>
                  </div>
                ))}
                {pricingSuggestion.partsAmount > 0 && (
                  <div className="flex justify-between text-xs">
                    <span className="text-ink-700">Linh kiện</span>
                    <span className="data-tag text-ink-900">
                      {formatCurrency(pricingSuggestion.partsAmount)}
                    </span>
                  </div>
                )}
                {pricingSuggestion.missingSkills.length > 0 && (
                  <p className="text-xs text-amber-600">
                    Thiếu giá cho: {pricingSuggestion.missingSkills.join(', ')}
                  </p>
                )}
                <div className="flex justify-between text-sm font-semibold pt-2 border-t border-ink-700/10">
                  <span>Tổng</span>
                  <span className="data-tag text-teal-600">
                    {formatCurrency(pricingSuggestion.suggestedTotal)}
                  </span>
                </div>
                <button
                  onClick={() => applyQuote(pricingSuggestion.suggestedTotal)}
                  disabled={!canQuote}
                  title={!canQuote ? 'Cần chuyển sang "Đang chẩn đoán" trước' : undefined}
                  className="w-full text-xs bg-ink-900 text-white rounded-lg py-2 mt-1 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Áp dụng báo giá này
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <input
                value={manualQuote}
                onChange={(e) => setManualQuote(e.target.value)}
                placeholder="Nhập giá thủ công"
                type="number"
                disabled={!canQuote}
                className="flex-1 text-sm rounded-lg border border-ink-700/20 px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50 disabled:bg-paper"
              />
              <button
                onClick={() => manualQuote && applyQuote(Number(manualQuote))}
                disabled={!canQuote}
                className="text-xs bg-ink-900/10 text-ink-900 rounded-lg px-3 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Lưu
              </button>
            </div>
          </div>

          {/* AI Dispatcher */}
          <div className="bg-white rounded-2xl border border-ink-700/10 p-5">
            <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <UserCheck size={15} />
              Kỹ thuật viên
            </h2>

            {ticket.assignedTechnicianId ? (
              <p className="text-sm text-ink-900 mb-3">Đã giao việc.</p>
            ) : (
              <p className="text-sm text-ink-500 mb-3">Chưa giao ai.</p>
            )}

            <button
              onClick={loadDispatcherSuggestions}
              disabled={dispatcherLoading}
              className="flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700 disabled:opacity-50"
            >
              <Sparkles size={13} />
              {dispatcherLoading ? 'Đang tìm...' : 'Gợi ý AI'}
            </button>

            {dispatcherSuggestions && (
              <div className="mt-3 space-y-2">
                {dispatcherSuggestions.length === 0 && (
                  <p className="text-xs text-ink-500">Không có kỹ thuật viên phù hợp.</p>
                )}
                {dispatcherSuggestions.map((s) => (
                  <button
                    key={s.technicianId}
                    onClick={() => assignTechnician(s.technicianId)}
                    className="w-full flex items-center justify-between bg-paper hover:bg-teal-500/10 rounded-lg px-3 py-2 text-left transition-colors"
                  >
                    <div>
                      <div className="text-sm font-medium text-ink-900">{s.fullName}</div>
                      <div className="text-xs text-ink-500">{s.openTicketsCount} ticket đang xử lý</div>
                    </div>
                    <span className="text-xs data-tag font-semibold text-teal-600">
                      {s.totalScore}đ
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
