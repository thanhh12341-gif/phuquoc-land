# Hướng dẫn Nhanh: Sửa Lỗi Form Liên Hệ

## Nếu form vẫn báo lỗi "Không thể gửi tin nhắn"

### Bước 1: Kiểm tra RLS trong Supabase

1. Mở Supabase Dashboard
2. Vào **SQL Editor**
3. Chạy lệnh sau để cho phép INSERT vào bảng contacts:

```sql
-- Enable RLS
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- Cho phép tất cả người dùng INSERT
CREATE POLICY "Allow public insert on contacts"
ON contacts
FOR INSERT
TO public
WITH CHECK (true);

-- Cho phép admin đọc và quản lý
CREATE POLICY "Allow authenticated read on contacts"
ON contacts
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated update on contacts"
ON contacts
FOR UPDATE
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated delete on contacts"
ON contacts
FOR DELETE
TO authenticated
USING (true);
```

### Bước 2: Kiểm tra Console Logs

Mở Developer Tools (F12) > Console để xem chi tiết lỗi từ API.

### Bước 3: Kiểm tra Environment Variables

Đảm bảo file `.env.local` có:
```
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```

### Bước 4: Kiểm tra Cấu trúc Bảng

Đảm bảo bảng `contacts` có các cột:
- `id` (bigserial, primary key)
- `name` (text, not null)
- `phone` (text, not null)
- `email` (text, nullable)
- `message` (text, not null)
- `is_read` (boolean, default false)
- `created_at` (timestamp, default now())

## Sau khi sửa

1. Restart Next.js dev server: `npm run dev`
2. Thử gửi form lại
3. Kiểm tra console logs để xem chi tiết lỗi (nếu có)



