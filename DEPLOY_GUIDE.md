# Hướng dẫn Deploy lên Môi trường Staging (Vercel)

## 📋 Checklist Trước Khi Deploy

### 1. Chuẩn bị Repository
- [ ] Đảm bảo code đã được commit và push lên GitHub/GitLab/Bitbucket
- [ ] Kiểm tra `.gitignore` đã loại trừ file `.env.local` và `.env`

### 2. Biến Môi trường Cần Thiết

Đảm bảo các biến sau được cấu hình trong Vercel Dashboard:

#### Biến Bắt buộc:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

#### Kiểm tra file `.env.local` (local) để lấy giá trị:
```bash
# Không commit file này lên Git!
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIza...
```

## 🚀 Các Bước Deploy lên Vercel

### Bước 1: Tạo Tài khoản Vercel
1. Truy cập https://vercel.com
2. Đăng nhập bằng GitHub/GitLab/Bitbucket
3. Chọn "Add New Project"

### Bước 2: Import Project
1. Chọn repository `phuquoc-land` từ danh sách
2. Vercel sẽ tự động phát hiện Next.js project

### Bước 3: Cấu hình Build Settings
- **Framework Preset**: Next.js (tự động)
- **Root Directory**: `./` (mặc định)
- **Build Command**: `npm run build` (tự động)
- **Output Directory**: `.next` (tự động)
- **Install Command**: `npm install` (tự động)

### Bước 4: Thêm Environment Variables
Trong phần **Environment Variables** của Vercel:

1. Click **"Add"** cho mỗi biến:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`

2. Chọn **Environment**: 
   - ✅ Production
   - ✅ Preview
   - ✅ Development

3. Click **"Save"**

### Bước 5: Deploy
1. Click **"Deploy"**
2. Chờ build hoàn tất (thường 2-5 phút)
3. Nhận URL deployment: `https://phuquoc-land-xxxxx.vercel.app`

## 🔒 Cấu hình Supabase RLS & CORS

### QUAN TRỌNG: Cho phép Domain Vercel truy cập Supabase

#### 1. Cấu hình CORS trong Supabase Dashboard:

1. Truy cập **Supabase Dashboard** → **Settings** → **API**
2. Trong phần **CORS**, thêm domain Vercel:
   ```
   https://phuquoc-land-xxxxx.vercel.app
   https://*.vercel.app
   ```

#### 2. Kiểm tra RLS Policies:

Đảm bảo các policies sau đã được thiết lập:

**Bảng `properties`:**
```sql
-- Cho phép public SELECT
CREATE POLICY "Allow public read on properties"
ON properties
FOR SELECT
TO public
USING (true);
```

**Bảng `contacts`:**
```sql
-- Cho phép public INSERT
CREATE POLICY "Allow public insert on contacts"
ON contacts
FOR INSERT
TO public
WITH CHECK (true);
```

**Storage Bucket `property-assets`:**
```sql
-- Cho phép public SELECT (đọc file)
CREATE POLICY "Allow public read on storage"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'property-assets');
```

#### 3. Kiểm tra Authentication Settings:

1. Vào **Supabase Dashboard** → **Authentication** → **URL Configuration**
2. Thêm **Site URL**: `https://phuquoc-land-xxxxx.vercel.app`
3. Thêm **Redirect URLs**: 
   ```
   https://phuquoc-land-xxxxx.vercel.app/**
   https://phuquoc-land-xxxxx.vercel.app/admin/**
   ```

## ✅ Kiểm tra Sau Khi Deploy

### 1. Test Các Tính năng Chính:
- [ ] Trang chủ load được
- [ ] Navbar hiển thị đúng
- [ ] Form tìm kiếm hoạt động
- [ ] Hiển thị danh sách properties
- [ ] Xem chi tiết property
- [ ] Form liên hệ gửi được
- [ ] Google Maps hiển thị (nếu có)

### 2. Test Admin Panel:
- [ ] Đăng nhập admin
- [ ] Quản lý properties
- [ ] Upload file
- [ ] Quản lý contacts

### 3. Kiểm tra Console:
- Mở **Developer Tools** (F12)
- Kiểm tra **Console** và **Network** tab
- Đảm bảo không có lỗi CORS hoặc RLS

## 🔧 Troubleshooting

### Lỗi: "Failed to fetch" hoặc CORS Error
**Giải pháp:**
1. Kiểm tra CORS settings trong Supabase Dashboard
2. Đảm bảo domain Vercel đã được thêm vào CORS whitelist

### Lỗi: "new row violates row-level security policy"
**Giải pháp:**
1. Kiểm tra RLS policies đã được tạo đúng
2. Chạy lại các SQL scripts trong `properties-rls-setup.sql` và `storage-rls-setup.sql`

### Lỗi: "Environment variable not found"
**Giải pháp:**
1. Vào Vercel Dashboard → Project Settings → Environment Variables
2. Đảm bảo tất cả biến đã được thêm
3. Redeploy project sau khi thêm biến mới

### Build Failed
**Giải pháp:**
1. Kiểm tra logs trong Vercel Dashboard
2. Test build local: `npm run build`
3. Kiểm tra TypeScript errors: `npx tsc --noEmit`

## 📝 Lưu Ý

1. **Không commit `.env.local`** lên Git
2. **Service Role Key** chỉ dùng ở server-side, không expose ra client
3. **Google Maps API Key** cần cấu hình domain restrictions trong Google Cloud Console
4. Mỗi lần push code mới, Vercel sẽ tự động deploy preview
5. Production deploy chỉ chạy khi merge vào branch `main` hoặc `master`

## 🔗 Tài liệu Tham khảo

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Supabase CORS Configuration](https://supabase.com/docs/guides/api/api-cors)
- [Supabase RLS Policies](https://supabase.com/docs/guides/auth/row-level-security)

