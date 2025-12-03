# Hướng dẫn Cấu hình CORS cho Supabase (Sau khi Deploy)

## 🎯 Mục đích

Sau khi deploy lên Vercel, bạn cần cấu hình Supabase để cho phép domain Vercel truy cập API và Storage.

## 📋 Các Bước Thực Hiện

### Bước 1: Lấy Domain Vercel

Sau khi deploy thành công, bạn sẽ nhận được URL dạng:
```
https://phuquoc-land-xxxxx.vercel.app
```

### Bước 2: Cấu hình CORS trong Supabase Dashboard

1. **Truy cập Supabase Dashboard:**
   - Vào https://supabase.com/dashboard
   - Chọn project của bạn

2. **Vào Settings → API:**
   - Tìm phần **"CORS"** hoặc **"Allowed Origins"**
   - Thêm các domain sau:
     ```
     https://phuquoc-land-xxxxx.vercel.app
     https://*.vercel.app
     http://localhost:3000
     ```

3. **Lưu cấu hình**

### Bước 3: Cấu hình Authentication URLs

1. **Vào Authentication → URL Configuration:**
   - **Site URL**: `https://phuquoc-land-xxxxx.vercel.app`
   - **Redirect URLs**: Thêm các URL sau:
     ```
     https://phuquoc-land-xxxxx.vercel.app/**
     https://phuquoc-land-xxxxx.vercel.app/admin/**
     https://phuquoc-land-xxxxx.vercel.app/login
     http://localhost:3000/**
     ```

2. **Lưu cấu hình**

### Bước 4: Kiểm tra RLS Policies

Đảm bảo các policies sau đã được thiết lập:

#### Bảng `properties`:
```sql
-- Cho phép public đọc properties
CREATE POLICY "Allow public read on properties"
ON properties
FOR SELECT
TO public
USING (true);
```

#### Bảng `contacts`:
```sql
-- Cho phép public gửi contact form
CREATE POLICY "Allow public insert on contacts"
ON contacts
FOR INSERT
TO public
WITH CHECK (true);
```

#### Storage Bucket `property-assets`:
```sql
-- Cho phép public đọc file
CREATE POLICY "Allow public read on storage"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'property-assets');
```

### Bước 5: Test CORS

Sau khi cấu hình, test bằng cách:

1. Mở trang web đã deploy
2. Mở **Developer Tools** (F12)
3. Vào tab **Console**
4. Kiểm tra không có lỗi CORS

## 🔍 Kiểm tra Lỗi CORS

### Lỗi thường gặp:
```
Access to fetch at 'https://xxxxx.supabase.co/...' from origin 
'https://phuquoc-land-xxxxx.vercel.app' has been blocked by CORS policy
```

### Giải pháp:
1. Kiểm tra domain đã được thêm vào CORS whitelist chưa
2. Đảm bảo format URL đúng (có `https://`, không có trailing slash)
3. Nếu dùng wildcard `*.vercel.app`, đảm bảo Supabase hỗ trợ wildcard

## 📝 Lưu Ý

1. **Wildcard Domain**: Một số Supabase projects có thể không hỗ trợ wildcard `*.vercel.app`. Trong trường hợp này, bạn cần thêm từng preview URL riêng lẻ.

2. **Preview Deployments**: Mỗi Pull Request trên Vercel sẽ tạo một preview URL mới. Bạn có thể:
   - Thêm từng preview URL vào CORS
   - Hoặc sử dụng một domain custom (recommended)

3. **Production Domain**: Khi có domain production, nhớ thêm vào CORS và Authentication URLs.

## 🔗 Tài liệu Tham khảo

- [Supabase CORS Documentation](https://supabase.com/docs/guides/api/api-cors)
- [Supabase Authentication URLs](https://supabase.com/docs/guides/auth/auth-helpers/nextjs)

