# Troubleshooting: Lỗi Upload File

## Lỗi "JWS Protected Header is invalid"

### Nguyên nhân:
Lỗi này xảy ra khi Service Role Key không hợp lệ hoặc có format sai. Supabase Client cố parse key như một JWT token nhưng không thành công.

### Giải pháp:

#### Bước 1: Kiểm tra Service Role Key trong .env.local
```env
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Lưu ý:**
- Key phải bắt đầu bằng `eyJ` (JWT token format)
- Key rất dài (thường > 200 ký tự)
- Không có khoảng trắng hoặc ký tự lạ
- Phải copy đầy đủ, không bị cắt ngắn

#### Bước 2: Lấy lại Service Role Key
1. Mở Supabase Dashboard: https://supabase.com/dashboard
2. Chọn project của bạn
3. Vào **Settings** → **API**
4. Tìm phần **Project API keys**
5. Copy **service_role key** (⚠️ BẢO MẬT: Không chia sẻ!)
6. Paste vào `.env.local`:
   ```env
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlvdXJfcHJvamVjdF9yZWYiLCJyb2xlIjoic2VydmljZV9yb2xlIiwiaWF0IjoxNjE2MjM5MDIyLCJleHAiOjE3NzQwMTU0MjJ9.your_signature_here
   ```

#### Bước 3: Restart Development Server
Sau khi cập nhật `.env.local`, restart server:
```bash
# Dừng server (Ctrl+C)
# Sau đó chạy lại
npm run dev
```

#### Bước 4: Kiểm tra Key có hợp lệ không
Key hợp lệ phải:
- ✅ Bắt đầu bằng `eyJ`
- ✅ Có 3 phần cách nhau bởi dấu chấm (`.`)
- ✅ Rất dài (thường > 200 ký tự)
- ✅ Không có khoảng trắng

Ví dụ key hợp lệ:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlvdXJfcHJvamVjdCIsInJvbGUiOiJzZXJ2aWNlX3JvbGUiLCJpYXQiOjE2MTYyMzkwMjIsImV4cCI6MTc3NDAxNTQyMn0.signature_here
```

## Lỗi khác

### "Missing Supabase Service Role Key"
- ✅ Kiểm tra file `.env.local` có tồn tại không
- ✅ Kiểm tra biến `SUPABASE_SERVICE_ROLE_KEY` đã được set chưa
- ✅ Restart development server sau khi thêm biến

### "Bucket not found"
- ✅ Kiểm tra bucket `property-assets` đã được tạo trong Supabase Storage
- ✅ Xem file `RLS_SETUP_STORAGE.md` để biết cách tạo bucket

### "row-level security policy"
- ✅ Kiểm tra RLS policies đã được tạo cho bucket `property-assets`
- ✅ Chạy SQL script trong file `storage-rls-setup.sql`
- ✅ Xem file `RLS_SETUP_STORAGE.md` để biết chi tiết

## Debug Steps

1. **Kiểm tra Environment Variables:**
   ```bash
   # Trong terminal, chạy:
   node -e "console.log(process.env.SUPABASE_SERVICE_ROLE_KEY?.substring(0, 20))"
   ```
   Nếu in ra `undefined`, key chưa được load.

2. **Kiểm tra Key Format:**
   ```bash
   node -e "const key = process.env.SUPABASE_SERVICE_ROLE_KEY; console.log('Starts with eyJ:', key?.startsWith('eyJ')); console.log('Length:', key?.length);"
   ```

3. **Xem Console Logs:**
   - Mở browser console (F12)
   - Xem Network tab khi upload file
   - Kiểm tra error message chi tiết

4. **Kiểm tra Server Logs:**
   - Xem terminal nơi chạy `npm run dev`
   - Tìm log bắt đầu bằng `❌ [UPLOAD]`

## Kiểm tra nhanh

Sau khi cấu hình, test upload:
1. Đăng nhập vào Admin panel
2. Vào form Thêm/Sửa property
3. Chọn file ảnh/video
4. Click "Thêm mới" hoặc "Cập nhật"
5. Kiểm tra console log - không có lỗi JWT
6. File được upload thành công

## Vẫn gặp lỗi?

Nếu vẫn gặp lỗi sau khi làm theo các bước trên:
1. Kiểm tra lại Service Role Key trong Supabase Dashboard
2. Tạo key mới nếu cần (revoke key cũ và tạo lại)
3. Đảm bảo `.env.local` không có syntax error
4. Restart development server
5. Clear browser cache và cookies
6. Thử upload lại

