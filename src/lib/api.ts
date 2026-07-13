import axios from 'axios';

/**
 * API client dung chung cho toan bo frontend. Base URL rong ('') vi dev dung
 * proxy cua Vite (xem vite.config.ts) tro /api toi backend NestJS - luc build
 * production that, set VITE_API_BASE_URL tro thang toi domain backend.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
});

// Tu dong dinh kem JWT token (neu da dang nhap) vao moi request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ai_bos_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Neu req.response = undefined -> request KHONG BAO GIO toi duoc server (mat mang,
// CORS chan, backend chua chay/sai port) - khac hoan toan voi loi API THAT (co status code).
// Truoc day 2 truong hop nay bi gop chung thanh 1 thong bao mo ho "Khong the...",
// khien khong biet dang loi gi de sua. Gio tach ro de chan doan nhanh.
export function getErrorMessage(err: any): string {
  if (!err.response) {
    return `Không kết nối được tới server (${err.message}). Kiểm tra: (1) Backend có đang chạy ở localhost:3000 không, (2) file .env của Backend đã có ALLOWED_ORIGINS=http://localhost:5173 chưa.`;
  }

  const status = err.response.status;
  const message = err.response.data?.message;
  const text = Array.isArray(message) ? message.join(', ') : message;

  return `[Lỗi ${status}] ${text || 'Không xác định.'}`;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ai_bos_token');
      localStorage.removeItem('ai_bos_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

// filePath tra ve tu backend la duong dan DAY DU tren server (vd multer luu
// "/app/uploads/warehouse/xxx.jpg") - Frontend chi can lay ten file cuoi cung
// de ghep thanh URL cong khai dung dinh dang backend da serve tinh.
export function getWarehouseImageUrl(filePath: string): string {
  const fileName = filePath.split(/[\\/]/).pop();
  return `/uploads/warehouse/${fileName}`;
}
