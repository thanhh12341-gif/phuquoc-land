# Hướng dẫn Cấu hình RLS cho Bảng Contacts

## Vấn đề
Nếu form liên hệ báo lỗi "permission denied" hoặc "Không có quyền gửi tin nhắn", bạn cần cấu hình Row Level Security (RLS) trong Supabase.

## Giải pháp

### Bước 1: Mở Supabase Dashboard
1. Truy cập https://supabase.com/dashboard
2. Chọn project của bạn
3. Vào **Authentication** > **Policies**

### Bước 2: Cấu hình RLS cho bảng `contacts`

#### Option 1: Cho phép tất cả người dùng INSERT (Khuyến nghị cho form công khai)

1. Vào **Table Editor** > chọn bảng `contacts`
2. Click vào tab **Policies**
3. Click **New Policy**
4. Tạo policy với các thông tin sau:

**Policy Name:** `Allow public insert`
**Allowed Operation:** `INSERT`
**Target Roles:** `public`, `anon`
**Policy Definition:**
```sql
true
```

Hoặc chạy SQL trực tiếp trong **SQL Editor**:

```sql
-- Cho phép tất cả người dùng (kể cả chưa đăng nhập) INSERT vào contacts
CREATE POLICY "Allow public insert on contacts"
ON contacts
FOR INSERT
TO public
WITH CHECK (true);
```

#### Option 2: Chỉ cho phép INSERT với validation (An toàn hơn)

```sql
-- Cho phép INSERT nhưng validate dữ liệu
CREATE POLICY "Allow public insert on contacts"
ON contacts
FOR INSERT
TO public
WITH CHECK (
  name IS NOT NULL AND 
  phone IS NOT NULL AND 
  message IS NOT NULL
);
```

### Bước 3: Cho phép Admin đọc và quản lý contacts

```sql
-- Cho phép authenticated users (admin) đọc tất cả contacts
CREATE POLICY "Allow authenticated read on contacts"
ON contacts
FOR SELECT
TO authenticated
USING (true);

-- Cho phép authenticated users (admin) cập nhật contacts
CREATE POLICY "Allow authenticated update on contacts"
ON contacts
FOR UPDATE
TO authenticated
USING (true);

-- Cho phép authenticated users (admin) xóa contacts
CREATE POLICY "Allow authenticated delete on contacts"
ON contacts
FOR DELETE
TO authenticated
USING (true);
```

### Bước 4: Kiểm tra RLS đã được bật

Đảm bảo RLS đã được enable trên bảng:

```sql
-- Kiểm tra RLS status
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'contacts';

-- Nếu rowsecurity = false, enable RLS:
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
```

## Cấu trúc Bảng Contacts

Đảm bảo bảng `contacts` có các cột sau:

```sql
CREATE TABLE contacts (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Kiểm tra

Sau khi cấu hình xong, thử gửi form liên hệ lại. Nếu vẫn gặp lỗi, kiểm tra:
1. RLS đã được enable trên bảng `contacts`
2. Policy INSERT đã được tạo và active
3. Policy cho phép role `public` hoặc `anon`
4. Các cột trong bảng đúng với code



