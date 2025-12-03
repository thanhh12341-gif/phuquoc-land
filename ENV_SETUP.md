# Hướng dẫn Cấu hình Environment Variables

## Biến môi trường cần thiết

Tạo file `.env.local` trong thư mục gốc của project với các biến sau:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Supabase Service Role Key (QUAN TRỌNG cho Storage Upload)
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

## Cách lấy các giá trị

### 1. NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY
1. Mở Supabase Dashboard: https://supabase.com/dashboard
2. Chọn project của bạn
3. Vào **Settings** → **API**
4. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. SUPABASE_SERVICE_ROLE_KEY (QUAN TRỌNG)
1. Trong Supabase Dashboard, vào **Settings** → **API**
2. Tìm phần **Project API keys**
3. Copy **service_role key** (⚠️ BẢO MẬT: Không chia sẻ key này!)
4. Paste vào `.env.local` → `SUPABASE_SERVICE_ROLE_KEY`

**Lưu ý quan trọng:**
- Service Role Key phải là JWT token hợp lệ (bắt đầu bằng `eyJ`)
- Key có quyền cao, bypass RLS
- **KHÔNG** commit file `.env.local` vào Git
- **KHÔNG** chia sẻ key này với ai
- Chỉ sử dụng trong Server-side code
- Nếu gặp lỗi "JWS Protected Header is invalid", kiểm tra:
  - Key có đúng format JWT không (bắt đầu bằng `eyJ`)
  - Key có bị cắt ngắn hoặc có ký tự lạ không
  - Key có được copy đầy đủ không (thường rất dài)

## Tại sao cần Service Role Key?

Hệ thống sử dụng custom authentication (bảng `admin_users`), không dùng Supabase Auth. Khi upload file lên Storage, Supabase RLS yêu cầu authenticated user. Service Role Key cho phép bypass RLS và thực hiện upload.

## Kiểm tra cấu hình

Sau khi cấu hình, restart development server:
```bash
npm run dev
```

Nếu thiếu Service Role Key, bạn sẽ thấy lỗi:
```
Missing Supabase Service Role Key. Please set SUPABASE_SERVICE_ROLE_KEY in .env.local
```

