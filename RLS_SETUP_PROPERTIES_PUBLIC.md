# Hướng dẫn Cấu hình RLS cho Bảng Properties (Public Access)

## Vấn đề
Nếu trang chủ không thể fetch properties (lỗi "Error fetching properties: 0" hoặc "permission denied"), bạn cần cấu hình Row Level Security (RLS) trong Supabase để cho phép public access.

## Giải pháp

### Bước 1: Mở Supabase Dashboard
1. Truy cập https://supabase.com/dashboard
2. Chọn project của bạn
3. Vào **SQL Editor**

### Bước 2: Cấu hình RLS cho bảng `properties`

#### Bước 2.1: Enable RLS
```sql
-- Enable RLS trên bảng properties
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
```

#### Bước 2.2: Tạo Policy cho Public SELECT (QUAN TRỌNG)
```sql
-- Cho phép tất cả người dùng (public/anonymous) đọc properties
CREATE POLICY "Allow public read on properties"
ON properties
FOR SELECT
TO public
USING (true);
```

**Lưu ý quan trọng:**
- Policy này cho phép **TẤT CẢ** người dùng (kể cả chưa đăng nhập) có thể xem properties
- Điều này cần thiết để trang chủ hoạt động đúng
- `TO public` nghĩa là áp dụng cho role `public` (anonymous users)
- `USING (true)` nghĩa là luôn cho phép SELECT

#### Bước 2.3: Kiểm tra Policy đã được tạo
```sql
-- Xem tất cả policies trên bảng properties
SELECT * FROM pg_policies WHERE tablename = 'properties';
```

Bạn sẽ thấy policy "Allow public read on properties" với:
- `policyname`: Allow public read on properties
- `cmd`: SELECT
- `roles`: {public}
- `qual`: (true)

### Bước 3: Kiểm tra RLS đã được bật
```sql
-- Kiểm tra RLS status
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'properties';

-- Nếu rowsecurity = false, enable RLS:
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
```

## Cấu trúc Policy đầy đủ (nếu cần)

Nếu bạn muốn có cả policy cho authenticated users (admin):

```sql
-- Cho phép authenticated users (admin) đọc tất cả properties
CREATE POLICY "Allow authenticated read on properties"
ON properties
FOR SELECT
TO authenticated
USING (true);

-- Cho phép authenticated users (admin) tạo properties
CREATE POLICY "Allow authenticated insert on properties"
ON properties
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Cho phép authenticated users (admin) cập nhật properties
CREATE POLICY "Allow authenticated update on properties"
ON properties
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Cho phép authenticated users (admin) xóa properties
CREATE POLICY "Allow authenticated delete on properties"
ON properties
FOR DELETE
TO authenticated
USING (true);
```

## Troubleshooting

### Lỗi "permission denied" khi public xem properties
- ✅ Kiểm tra RLS đã được enable: `SELECT tablename, rowsecurity FROM pg_tables WHERE tablename = 'properties';`
- ✅ Kiểm tra policy "Allow public read on properties" đã được tạo
- ✅ Đảm bảo policy cho phép `public` role (không phải `authenticated`)
- ✅ Đảm bảo `USING (true)` trong policy

### Lỗi "Error fetching properties: 0"
- ✅ Kiểm tra RLS policy đã được tạo đúng
- ✅ Kiểm tra bảng `properties` có dữ liệu không
- ✅ Kiểm tra console log để xem chi tiết lỗi

### Xóa và tạo lại Policy (nếu cần)
```sql
-- Xóa policy cũ (nếu có)
DROP POLICY IF EXISTS "Allow public read on properties" ON properties;

-- Tạo lại policy
CREATE POLICY "Allow public read on properties"
ON properties
FOR SELECT
TO public
USING (true);
```

## Lưu ý Bảo mật

1. **Public SELECT**: Policy này cho phép mọi người xem properties - cần thiết cho trang chủ
2. **Không cho phép Public INSERT/UPDATE/DELETE**: Chỉ admin (authenticated) mới có thể thêm/sửa/xóa
3. **RLS luôn được bật**: Đảm bảo RLS luôn được enable để bảo vệ dữ liệu

## Kiểm tra nhanh

Sau khi cấu hình, test bằng cách:
1. Mở trang chủ (không đăng nhập)
2. Kiểm tra console log - không có lỗi "permission denied"
3. Properties hiển thị đúng trên trang chủ

