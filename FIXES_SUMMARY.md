# Tóm tắt các sửa lỗi đã thực hiện

## 1. Sửa lỗi RLS khi Upload File ✅

### Vấn đề:
- Lỗi "new row violates row-level security policy" khi upload file
- Session Admin không được truyền đúng cách, user bị coi là anon

### Giải pháp:
- Tạo `createServiceRoleClient()` trong `lib/supabaseServer.ts`
- Sử dụng Service Role Key để bypass RLS cho Storage operations
- Cập nhật `app/api/admin/upload/route.ts` để dùng Service Role Client

### Cấu hình cần thiết:
1. Thêm `SUPABASE_SERVICE_ROLE_KEY` vào `.env.local` (xem `ENV_SETUP.md`)
2. Lấy Service Role Key từ Supabase Dashboard → Settings → API

## 2. Kiểm tra và sửa lỗi tên cột ✅

### Vấn đề:
- Logic PUT dùng `full_description` thay vì `description`
- Lỗi "Không thể cập nhật property" trong form Sửa

### Giải pháp:
- Đã sửa `app/api/admin/properties/[id]/route.ts`
- Logic: Ưu tiên `full_description` nếu có, nếu không dùng `description`
- Lưu vào cột `description` trong database (không dùng `full_description`)

### Code:
```typescript
const finalDescription = (full_description && full_description.trim()) 
  ? full_description.trim() 
  : description.trim();

const updateData: any = {
  // ...
  description: finalDescription, // Chỉ dùng cột description trong database
  // ...
};
```

## 3. Kiểm tra lỗi Fetch dữ liệu trang chủ ✅

### Vấn đề:
- Lỗi "Error fetching properties: 0" trên trang chủ
- Có thể do RLS Policy chưa được cấu hình đúng

### Giải pháp:
- Cải thiện error handling trong `app/page.tsx`
- Không throw error, chỉ log và tiếp tục với empty arrays
- Tạo file `RLS_SETUP_PROPERTIES_PUBLIC.md` với hướng dẫn cấu hình RLS

### Cấu hình RLS cần thiết:
Chạy SQL sau trong Supabase Dashboard:

```sql
-- Enable RLS
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Tạo policy cho public SELECT
CREATE POLICY "Allow public read on properties"
ON properties
FOR SELECT
TO public
USING (true);
```

Xem file `RLS_SETUP_PROPERTIES_PUBLIC.md` để biết chi tiết.

## 4. Cấu hình RLS cho Storage ✅

### Vấn đề:
- Cần RLS Policy cho bucket `property-assets` để cho phép upload

### Giải pháp:
- Tạo file `RLS_SETUP_STORAGE.md` với hướng dẫn chi tiết
- Tạo file `storage-rls-setup.sql` với SQL script sẵn sàng

### Cấu hình cần thiết:
Chạy SQL script trong `storage-rls-setup.sql` hoặc xem `RLS_SETUP_STORAGE.md`

## Checklist hoàn thành

- [x] Sửa lỗi RLS khi upload file (dùng Service Role Client)
- [x] Kiểm tra và sửa logic PUT (dùng description thay vì full_description)
- [x] Cải thiện error handling trên trang chủ
- [x] Tạo hướng dẫn cấu hình RLS cho Properties table
- [x] Tạo hướng dẫn cấu hình RLS cho Storage
- [x] Tạo hướng dẫn cấu hình Environment Variables

## Các file đã tạo/cập nhật

### Files mới:
- `ENV_SETUP.md` - Hướng dẫn cấu hình environment variables
- `RLS_SETUP_PROPERTIES_PUBLIC.md` - Hướng dẫn RLS cho Properties
- `RLS_SETUP_STORAGE.md` - Hướng dẫn RLS cho Storage
- `storage-rls-setup.sql` - SQL script cho Storage RLS
- `FIXES_SUMMARY.md` - File này

### Files đã cập nhật:
- `lib/supabaseServer.ts` - Thêm `createServiceRoleClient()`
- `app/api/admin/upload/route.ts` - Dùng Service Role Client
- `app/api/admin/properties/[id]/route.ts` - Sửa logic description
- `app/page.tsx` - Cải thiện error handling

## Bước tiếp theo

1. **Cấu hình Environment Variables:**
   - Thêm `SUPABASE_SERVICE_ROLE_KEY` vào `.env.local`
   - Xem `ENV_SETUP.md` để biết cách lấy key

2. **Cấu hình RLS cho Properties:**
   - Chạy SQL trong `RLS_SETUP_PROPERTIES_PUBLIC.md`
   - Đảm bảo policy cho public SELECT đã được tạo

3. **Cấu hình RLS cho Storage:**
   - Chạy SQL script trong `storage-rls-setup.sql`
   - Hoặc làm theo hướng dẫn trong `RLS_SETUP_STORAGE.md`

4. **Test:**
   - Test upload file trong Admin panel
   - Test fetch properties trên trang chủ
   - Test update property trong form Sửa

## Lưu ý quan trọng

- **Service Role Key**: Có quyền cao, không chia sẻ và không commit vào Git
- **RLS Policies**: Cần được cấu hình đúng để hệ thống hoạt động
- **Error Handling**: Đã được cải thiện để tránh crash khi có lỗi

