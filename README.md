# AI BOS Frontend — React + Vite + Tailwind v4

Giao diện quản trị cho AI BOS (PCTech/RemoteIT). Sprint đầu tiên: **Đăng nhập + Dashboard tổng quan**.

## Cài đặt

```bash
npm install
```

## Chạy dev (cần Backend đang chạy ở `localhost:3000`)

```bash
npm run dev
```

Mở `http://localhost:5173`. Vite tự động proxy mọi request `/api/*` và `/health` tới `http://localhost:3000` (xem `vite.config.ts`) — **không cần cấu hình CORS thủ công lúc dev**.

**Lưu ý quan trọng:** Backend cần thêm `http://localhost:5173` vào `ALLOWED_ORIGINS` trong file `.env` của backend:
```
ALLOWED_ORIGINS=http://localhost:5173
```

## Test luồng đăng nhập

1. Đảm bảo Backend đang chạy (`npm run start:dev` trong thư mục `ai-bos`) và đã có ít nhất 1 tài khoản
2. Mở `http://localhost:5173/login`
3. Đăng nhập bằng email/mật khẩu đã đăng ký
4. Sẽ chuyển tới Dashboard, hiển thị:
   - **Admin**: đầy đủ 6 thẻ KPI (ticket đang mở, đã đóng hôm nay, linh kiện sắp hết, đơn hàng chờ, doanh thu hôm nay/tháng)
   - **Technician**: chỉ thấy khối lượng công việc kỹ thuật viên (không thấy doanh thu — đúng theo `RolesGuard` đã cấu hình ở backend)

## Build production

```bash
npm run build
```

Output tại `dist/` — deploy như 1 static site bình thường (Nginx, Vercel, Netlify...). Nhớ set `VITE_API_BASE_URL` trỏ đúng domain backend thật trước khi build (xem `.env.example`).

## Cấu trúc thư mục

```
src/
├── components/
│   ├── Layout.tsx          # Sidebar + khung nội dung chính
│   └── ProtectedRoute.tsx  # Chặn truy cập nếu chưa đăng nhập
├── context/
│   └── AuthContext.tsx     # Quản lý đăng nhập/đăng xuất, lưu JWT
├── lib/
│   └── api.ts              # Axios client, tự đính JWT, tự đăng xuất khi hết hạn
├── pages/
│   ├── Login.tsx
│   └── Dashboard.tsx
├── App.tsx                 # Định tuyến (React Router)
└── index.css                # Theme màu/font riêng (xem bên dưới)
```

## Thiết kế

- **Màu:** than chì (`ink-900` #1A2129) làm sidebar, xanh ngọc kỹ thuật (`teal-500` #2DD4BF) làm accent — gợi cảm giác màn hình chẩn đoán/mạch điện, khớp tinh thần "xưởng sửa chữa kỹ thuật"
- **Font:** Inter cho nội dung, **JetBrains Mono cho dữ liệu** (mã ticket, số tiền, ID) — dùng class `.data-tag`, tạo dấu ấn riêng nhất quán
- Sidebar hiện sẵn khung menu cho các module tương lai (Ticket, Khách hàng, Kho...) ở trạng thái mờ "sắp ra mắt" — để bạn hình dung lộ trình, chưa hoạt động

## Việc còn thiếu (sẽ làm ở các Sprint tiếp theo)

- Các trang: Ticket, Khách hàng, Kho, Hóa đơn, Bảo hành, Cửa hàng
- Màn hình AI Chat Website admin (giám sát/can thiệp webchat đã có API sẵn)
- Refresh token tự động (hiện chỉ tự đăng xuất khi token hết hạn, chưa tự làm mới)
