-- ============================================
-- Supabase Storage RLS Setup Script
-- Bucket: property-assets
-- ============================================

-- Bước 1: Tạo bucket (nếu chưa có)
-- Lưu ý: Nếu bucket đã tồn tại, lệnh này sẽ không làm gì (ON CONFLICT DO NOTHING)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('property-assets', 'property-assets', true, 52428800)
ON CONFLICT (id) DO NOTHING;

-- Bước 2: Xóa các policies cũ (nếu có) để tránh conflict
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated update" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated delete" ON storage.objects;

-- Bước 3: Tạo policy cho INSERT (Upload) - Cho phép authenticated users upload
CREATE POLICY "Allow authenticated uploads"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'property-assets'
);

-- Bước 4: Tạo policy cho SELECT (View/Download) - Cho phép public xem file
CREATE POLICY "Allow public read"
ON storage.objects
FOR SELECT
TO public
USING (
  bucket_id = 'property-assets'
);

-- Bước 5: Tạo policy cho UPDATE (Optional) - Cho phép authenticated users cập nhật file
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

-- Bước 6: Tạo policy cho DELETE (Optional) - Cho phép authenticated users xóa file
CREATE POLICY "Allow authenticated delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'property-assets'
);

-- ============================================
-- Kiểm tra kết quả
-- ============================================

-- Kiểm tra bucket đã được tạo
SELECT * FROM storage.buckets WHERE id = 'property-assets';

-- Kiểm tra policies đã được tạo
SELECT 
  policyname,
  cmd,
  roles,
  qual,
  with_check
FROM pg_policies 
WHERE schemaname = 'storage' 
  AND tablename = 'objects'
  AND policyname LIKE '%property-assets%' 
     OR policyname LIKE '%authenticated%'
     OR policyname LIKE '%public%';

