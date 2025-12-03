# Phú Quốc Land - Bất Động Sản Phú Quốc

Website bất động sản cao cấp tại Phú Quốc với hệ thống CMS hoàn chỉnh.

## Tính năng

### Frontend
- Trang chủ với Hero section, Search bar, và danh sách properties
- Trang chi tiết bất động sản với video YouTube và Google Maps
- Trang "Về chúng tôi" với nội dung động từ CMS
- Trang liên hệ với form gửi tin nhắn
- Trang "Đã Giao Dịch" hiển thị các lô đất đã bán

### CMS Admin
- Quản lý Bất động sản (CRUD)
- Quản lý Liên hệ (xem, đánh dấu đã đọc, xóa)
- Chỉnh sửa nội dung "Về chúng tôi"

### Bảo mật
- Custom authentication với bảng `admin_users`
- Session management với HTTP-only cookies
- Protected admin routes

## Cài đặt

1. Clone repository
2. Cài đặt dependencies:
```bash
npm install
```

3. Tạo file `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Chạy development server:
```bash
npm run dev
```

## Setup Database

### 1. Tạo các bảng trong Supabase

Xem file `RLS_SETUP.md` và `RLS_SETUP_PROPERTIES.md` để biết cách tạo bảng và cấu hình RLS.

### 2. Tạo Admin đầu tiên

Xem file `SETUP_ADMIN.md` để biết cách tạo tài khoản admin.

## Cấu hình RLS (Row Level Security)

### Bảng `contacts`
- Public: INSERT (cho phép gửi form liên hệ)
- Authenticated: SELECT, UPDATE, DELETE (admin quản lý)

Xem `RLS_SETUP.md` để biết chi tiết.

### Bảng `properties`
- Public: SELECT (cho phép xem properties)
- Authenticated: SELECT, INSERT, UPDATE, DELETE (admin quản lý)

Xem `RLS_SETUP_PROPERTIES.md` để biết chi tiết.

### Bảng `site_config`
- Public: SELECT (cho phép đọc nội dung)
- Authenticated: SELECT, INSERT, UPDATE (admin chỉnh sửa)

## Cấu trúc Project

```
app/
  ├── admin/              # Trang admin (protected)
  ├── api/
  │   ├── auth/          # Authentication APIs
  │   ├── admin/         # Admin APIs (protected)
  │   └── contact/       # Contact form API
  ├── contact/           # Trang liên hệ
  ├── properties/[id]/   # Trang chi tiết property
  └── sold/              # Trang lô đất đã bán

components/
  ├── admin/             # Admin components
  ├── PropertyCardLuxury.tsx
  ├── PropertyDetailContent.tsx
  └── NavbarLuxury.tsx

lib/
  ├── utils.ts           # Utility functions (formatPrice, etc.)
  ├── authHelpers.server.ts
  ├── authHelpers.client.ts
  └── supabaseClient.ts
```

## Lưu ý quan trọng

1. **RLS Policies**: Phải cấu hình RLS trong Supabase để hệ thống hoạt động đúng
2. **Admin Authentication**: Sử dụng custom authentication với `admin_users` table
3. **Session**: Session được quản lý bằng HTTP-only cookies
4. **Environment Variables**: Đảm bảo `.env.local` có đầy đủ Supabase credentials

## Troubleshooting

### Form liên hệ không gửi được
- Xem `QUICK_FIX_CONTACT.md` hoặc `RLS_SETUP.md`

### Admin không thể CRUD properties
- Xem `RLS_SETUP_PROPERTIES.md`

### Lỗi authentication
- Kiểm tra session cookies
- Đảm bảo đã tạo admin user trong `admin_users` table
