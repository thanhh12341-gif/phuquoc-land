# Hướng dẫn Cấu hình RLS cho Supabase Storage (Bucket property-assets)

## Vấn đề
Nếu Admin không thể upload file lên Supabase Storage (lỗi "permission denied" hoặc "Bucket not found"), bạn cần cấu hình Row Level Security (RLS) cho Storage bucket.

## Giải pháp

### Cách 1: Sử dụng Supabase Dashboard (Khuyến nghị)

#### Bước 1: Truy cập Storage Policies
1. Mở Supabase Dashboard: https://supabase.com/dashboard
2. Chọn project của bạn
3. Vào **Storage** (menu bên trái)
4. Chọn bucket **property-assets**
5. Click vào tab **Policies**

#### Bước 2: Tạo Policy cho INSERT (Upload)
1. Click nút **"New Policy"** hoặc **"Create Policy"**
2. Chọn **"For full customization"** hoặc **"Custom Policy"**
3. Điền thông tin:
   - **Policy Name**: `Allow authenticated uploads`
   - **Allowed Operation**: Chọn **INSERT**
   - **Target Roles**: Chọn **authenticated**
   - **USING Expression**: Để trống hoặc `true`
   - **WITH CHECK Expression**: 
     ```sql
     bucket_id = 'property-assets'
     ```
4. Click **"Review"** và **"Save Policy"**

#### Bước 3: Tạo Policy cho SELECT (Download/View)
1. Click **"New Policy"** lại
2. Điền thông tin:
   - **Policy Name**: `Allow public read`
   - **Allowed Operation**: Chọn **SELECT**
   - **Target Roles**: Chọn **public** (để mọi người có thể xem ảnh/video)
   - **USING Expression**: 
     ```sql
     bucket_id = 'property-assets'
     ```
3. Click **"Save Policy"**

### Cách 2: Sử dụng SQL Editor (Nếu Dashboard không có sẵn)

#### Bước 1: Mở SQL Editor
1. Trong Supabase Dashboard, vào **SQL Editor**
2. Click **"New Query"**

#### Bước 2: Tạo Policy cho INSERT (Upload)
```sql
-- Cho phép người dùng đã đăng nhập (authenticated) upload file
CREATE POLICY "Allow authenticated uploads"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'property-assets'
);
```

#### Bước 3: Tạo Policy cho SELECT (Download/View)
```sql
-- Cho phép tất cả người dùng (public) xem/download file
CREATE POLICY "Allow public read"
ON storage.objects
FOR SELECT
TO public
USING (
  bucket_id = 'property-assets'
);
```

#### Bước 4: Tạo Policy cho UPDATE (Nếu cần)
```sql
-- Cho phép người dùng đã đăng nhập (authenticated) cập nhật file
CREATE POLICY "Allow authenticated update"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'property-assets'
)
WITH CHECK (
  bucket_id = 'property-assets'
);
```

#### Bước 5: Tạo Policy cho DELETE (Nếu cần)
```sql
-- Cho phép người dùng đã đăng nhập (authenticated) xóa file
CREATE POLICY "Allow authenticated delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'property-assets'
);
```

## Kiểm tra Policies đã được tạo

Chạy SQL sau để xem tất cả policies trên storage.objects:

```sql
-- Xem tất cả policies trên storage.objects
SELECT 
  policyname,
  cmd,
  roles,
  qual,
  with_check
FROM pg_policies 
WHERE schemaname = 'storage' AND tablename = 'objects';
```

Bạn sẽ thấy các policies:
- `Allow authenticated uploads` (INSERT, authenticated)
- `Allow public read` (SELECT, public)
- `Allow authenticated update` (UPDATE, authenticated) - nếu có
- `Allow authenticated delete` (DELETE, authenticated) - nếu có

## Kiểm tra Bucket đã được tạo

```sql
-- Xem tất cả buckets
SELECT * FROM storage.buckets;

-- Kiểm tra bucket property-assets có tồn tại không
SELECT * FROM storage.buckets WHERE id = 'property-assets';
```

Nếu bucket chưa tồn tại, tạo bucket:

```sql
-- Tạo bucket property-assets
INSERT INTO storage.buckets (id, name, public)
VALUES ('property-assets', 'property-assets', true);
```

**Lưu ý**: 
- `public = true` cho phép mọi người xem file (cần thiết để hiển thị ảnh/video trên website)
- `public = false` nếu bạn muốn chỉ authenticated users mới xem được

## Cấu hình Bucket (Nếu cần)

### Tạo bucket với cấu hình đầy đủ
```sql
-- Tạo bucket với public access
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'property-assets',
  'property-assets',
  true,
  52428800, -- 50MB limit
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm']
)
ON CONFLICT (id) DO NOTHING;
```

## Troubleshooting

### Lỗi "Bucket not found"
- ✅ Kiểm tra bucket `property-assets` đã được tạo chưa
- ✅ Chạy: `SELECT * FROM storage.buckets WHERE id = 'property-assets';`
- ✅ Nếu chưa có, tạo bucket bằng SQL ở trên

### Lỗi "permission denied" khi upload
- ✅ Kiểm tra policy "Allow authenticated uploads" đã được tạo
- ✅ Đảm bảo policy cho phép role `authenticated`
- ✅ Kiểm tra `WITH CHECK` expression có `bucket_id = 'property-assets'`
- ✅ Đảm bảo admin đã đăng nhập (có session cookie)

### Lỗi "permission denied" khi xem ảnh/video
- ✅ Kiểm tra policy "Allow public read" đã được tạo
- ✅ Đảm bảo policy cho phép role `public`
- ✅ Kiểm tra bucket có `public = true` không
- ✅ Chạy: `SELECT public FROM storage.buckets WHERE id = 'property-assets';`

### Xóa và tạo lại Policy (nếu cần)
```sql
-- Xóa policy cũ
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated update" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated delete" ON storage.objects;

-- Tạo lại policies (chạy lại các lệnh CREATE POLICY ở trên)
```

## Lưu ý Bảo mật

1. **INSERT Policy**: Chỉ cho phép `authenticated` users upload - bảo vệ khỏi spam upload
2. **SELECT Policy**: Cho phép `public` xem file - cần thiết để hiển thị ảnh/video trên website
3. **UPDATE/DELETE Policy**: Chỉ cho phép `authenticated` users - bảo vệ file khỏi bị xóa/sửa bởi người lạ

## Kiểm tra nhanh

Sau khi cấu hình, test bằng cách:
1. Đăng nhập vào Admin panel
2. Thử upload ảnh/video trong form Thêm/Sửa property
3. Kiểm tra console log - không có lỗi "permission denied"
4. File được upload thành công và có public URL

## SQL Script đầy đủ (Copy & Paste)

Chạy script sau để cấu hình đầy đủ:

```sql
-- 1. Tạo bucket (nếu chưa có)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('property-assets', 'property-assets', true, 52428800)
ON CONFLICT (id) DO NOTHING;

-- 2. Tạo policy cho INSERT (Upload)
CREATE POLICY "Allow authenticated uploads"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'property-assets'
);

-- 3. Tạo policy cho SELECT (View/Download)
CREATE POLICY "Allow public read"
ON storage.objects
FOR SELECT
TO public
USING (
  bucket_id = 'property-assets'
);

-- 4. Tạo policy cho UPDATE (Optional)
CREATE POLICY "Allow authenticated update"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'property-assets'
)
WITH CHECK (
  bucket_id = 'property-assets'
);

-- 5. Tạo policy cho DELETE (Optional)
CREATE POLICY "Allow authenticated delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'property-assets'
);
```

