-- ============================================
-- Supabase Properties RLS Setup Script
-- Bảng: public.properties
-- ============================================

-- Bước 1: Enable RLS trên bảng properties
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Bước 2: Xóa policy cũ nếu có (để tránh conflict)
DROP POLICY IF EXISTS "Allow public read on properties" ON properties;
DROP POLICY IF EXISTS "Allow authenticated read on properties" ON properties;

-- Bước 3: Tạo Policy cho Public SELECT (QUAN TRỌNG)
-- Cho phép tất cả người dùng (public/anonymous) đọc properties
CREATE POLICY "Allow public read on properties"
ON properties
FOR SELECT
TO public
USING (true);

-- Bước 4: Tạo Policy cho Authenticated SELECT (nếu cần)
-- Cho phép authenticated users đọc properties
CREATE POLICY "Allow authenticated read on properties"
ON properties
FOR SELECT
TO authenticated
USING (true);

-- ============================================
-- Kiểm tra kết quả
-- ============================================

-- Kiểm tra RLS đã được bật
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'properties';

-- Kiểm tra policies đã được tạo
SELECT 
  policyname,
  cmd,
  roles,
  qual,
  with_check
FROM pg_policies 
WHERE schemaname = 'public' 
  AND tablename = 'properties';

-- ============================================
-- Lưu ý
-- ============================================
-- Policy "Allow public read on properties" cho phép:
-- - Tất cả người dùng (kể cả chưa đăng nhập) có thể xem properties
-- - Cần thiết để trang chủ hoạt động đúng
-- - Không cho phép INSERT/UPDATE/DELETE (chỉ SELECT)

