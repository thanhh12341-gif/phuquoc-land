# Hướng dẫn Cấu hình RLS cho Bảng Properties (Admin)

## Vấn đề
Nếu Admin không thể Thêm/Sửa/Xóa properties, bạn cần cấu hình Row Level Security (RLS) trong Supabase.

## Giải pháp

### Bước 1: Mở Supabase Dashboard
1. Truy cập https://supabase.com/dashboard
2. Chọn project của bạn
3. Vào **SQL Editor**

### Bước 2: Cấu hình RLS cho bảng `properties`

#### Cho phép Public đọc (SELECT) - Tất cả người dùng có thể xem properties

```sql
-- Enable RLS
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Cho phép tất cả người dùng (public) đọc properties
CREATE POLICY "Allow public read on properties"
ON properties
FOR SELECT
TO public
USING (true);
```

#### Cho phép Admin (authenticated) CRUD - Chỉ admin mới có thể thêm/sửa/xóa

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

### Bước 3: Kiểm tra RLS đã được bật

```sql
-- Kiểm tra RLS status
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'properties';

-- Nếu rowsecurity = false, enable RLS:
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
```

### Bước 4: Kiểm tra Policies đã được tạo

```sql
-- Xem tất cả policies trên bảng properties
SELECT * FROM pg_policies WHERE tablename = 'properties';
```

## Lưu ý quan trọng

1. **Public SELECT**: Cho phép tất cả người dùng (kể cả chưa đăng nhập) xem properties - cần thiết cho trang chủ
2. **Authenticated CRUD**: Chỉ người dùng đã đăng nhập (admin) mới có thể thêm/sửa/xóa
3. **Session Admin**: Hệ thống sử dụng custom authentication với bảng `admin_users`, nhưng Supabase RLS sẽ kiểm tra role `authenticated` - bạn có thể cần điều chỉnh logic này nếu cần

## Troubleshooting

### Lỗi "permission denied" khi Admin thêm/sửa/xóa
- Kiểm tra RLS đã được enable
- Kiểm tra policies đã được tạo cho role `authenticated`
- Đảm bảo admin đã đăng nhập (có session cookie)

### Lỗi "permission denied" khi public xem properties
- Kiểm tra policy "Allow public read on properties" đã được tạo
- Đảm bảo policy cho phép `public` role

## Cấu trúc Bảng Properties

Đảm bảo bảng `properties` có các cột sau:

```sql
CREATE TABLE properties (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  price NUMERIC NOT NULL,
  area NUMERIC NOT NULL,
  description TEXT NOT NULL,
  is_hot BOOLEAN DEFAULT FALSE,
  sale_status TEXT DEFAULT 'Available' CHECK (sale_status IN ('Available', 'Sold', 'Reserved')),
  video_url TEXT,
  map_url TEXT,
  full_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```



