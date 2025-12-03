# ✅ Checklist Deploy lên Vercel

## Trước Khi Deploy

- [ ] Code đã được commit và push lên GitHub
- [ ] Đã test build local: `npm run build` thành công
- [ ] Đã có tài khoản Vercel (https://vercel.com)

## Biến Môi trường Cần Thêm vào Vercel

Lấy từ file `.env.local` và thêm vào Vercel Dashboard → Project Settings → Environment Variables:

- [ ] `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`

**Lưu ý:** Chọn tất cả environments (Production, Preview, Development)

## Các Bước Deploy

1. [ ] Đăng nhập Vercel → Add New Project
2. [ ] Import repository `phuquoc-land`
3. [ ] Thêm Environment Variables (xem trên)
4. [ ] Click Deploy
5. [ ] Chờ build hoàn tất
6. [ ] Lưu URL deployment: `https://phuquoc-land-xxxxx.vercel.app`

## Sau Khi Deploy - Cấu hình Supabase

### CORS Settings:
1. [ ] Vào Supabase Dashboard → Settings → API
2. [ ] Thêm domain Vercel vào CORS:
   - `https://phuquoc-land-xxxxx.vercel.app`
   - `https://*.vercel.app` (nếu hỗ trợ wildcard)

### Authentication URLs:
1. [ ] Vào Authentication → URL Configuration
2. [ ] Site URL: `https://phuquoc-land-xxxxx.vercel.app`
3. [ ] Redirect URLs: `https://phuquoc-land-xxxxx.vercel.app/**`

### RLS Policies:
- [ ] Đã chạy `properties-rls-setup.sql`
- [ ] Đã chạy `storage-rls-setup.sql`

## Test Sau Khi Deploy

- [ ] Trang chủ load được
- [ ] Form tìm kiếm hoạt động
- [ ] Hiển thị danh sách properties
- [ ] Xem chi tiết property
- [ ] Form liên hệ gửi được
- [ ] Admin login hoạt động
- [ ] Upload file hoạt động
- [ ] Không có lỗi CORS trong Console

## Xem Chi Tiết

Xem file `DEPLOY_GUIDE.md` và `SUPABASE_CORS_SETUP.md` để biết chi tiết từng bước.

