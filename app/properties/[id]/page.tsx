import { use } from 'react';
import Link from 'next/link';
import NavbarLuxury from '@/components/NavbarLuxury';
import PropertyDetailContent from '@/components/PropertyDetailContent';
import { supabase } from '@/lib/supabaseClient';

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Unwrap params Promise
  const { id } = await params;

  // Validate ID - không cho phép ID = "0" hoặc empty
  if (!id || id === '0' || id.trim() === '') {
    return (
      <div className="min-h-screen bg-white">
        <NavbarLuxury />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-700 mb-4">ID không hợp lệ</h2>
            <p className="text-gray-500 mb-6">ID bất động sản không hợp lệ hoặc không tồn tại.</p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-semibold rounded-lg hover:shadow-lg transition-all"
            >
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Fetch property data from Supabase
  // Hỗ trợ cả UUID và integer ID
  let propertyData, error;
  
  // Kiểm tra xem ID có phải là số nguyên hợp lệ không (lớn hơn 0)
  const isNumericId = !isNaN(Number(id)) && Number.isInteger(Number(id)) && Number(id) > 0;
  
  // Thử query với ID dạng số nguyên trước (nếu là số)
  if (isNumericId) {
    const numericQuery = await supabase
      .from('properties')
      .select('*')
      .eq('id', Number(id))
      .single();
    
    propertyData = numericQuery.data;
    error = numericQuery.error;
  } else {
    // Nếu không phải số, thử query với ID dạng string (cho UUID)
    const stringQuery = await supabase
      .from('properties')
      .select('*')
      .eq('id', id)
      .single();
    
    propertyData = stringQuery.data;
    error = stringQuery.error;
  }

  if (error || !propertyData) {
    // Log để debug
    console.error('Property fetch error:', error);
    console.error('Property ID:', id);
    console.error('Property ID type:', typeof id);
    console.error('Is numeric?', !isNaN(Number(id)));
    return (
      <div className="min-h-screen bg-white">
        <NavbarLuxury />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-700 mb-4">Không tìm thấy bất động sản</h2>
            <p className="text-gray-500 mb-6">Lô đất bạn đang tìm không tồn tại hoặc đã bị xóa.</p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-semibold rounded-lg hover:shadow-lg transition-all"
            >
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Map Supabase data to component format
  // Chuyển đổi tất cả dữ liệu thành format có thể serialize (string, number, boolean)
  // Xử lý các trường Date/Timestamp thành string nếu có
  // Không dùng location vì cột này không tồn tại, dùng location_district thay thế
  // Process images array - ensure it's always an array
  let imagesArray: string[] | null = null;
  if (propertyData.images) {
    if (Array.isArray(propertyData.images)) {
      // Already an array, filter out empty values
      imagesArray = propertyData.images.filter((img: any) => img && typeof img === 'string' && img.trim());
    } else if (typeof propertyData.images === 'string') {
      // String format, split by comma
      imagesArray = propertyData.images.split(',').map((url: string) => url.trim()).filter(Boolean);
    }
  }
  
  const property = {
    id: typeof propertyData.id === 'string' ? propertyData.id : String(propertyData.id),
    title: String(propertyData.title || ''),
    location: String(propertyData.location_district || ''), // Dùng location_district thay cho location
    price: Number(propertyData.price) || 0,
    area: Number(propertyData.area) || 0,
    description: String(propertyData.description || ''),
    fullDescription: String(propertyData.description || ''), // Chỉ dùng description
    images: imagesArray, // Array of image URLs
    videoUrl: String(propertyData.video_url || ''),
    mapUrl: propertyData.google_map_url ? String(propertyData.google_map_url) : null, // Can be null
    sale_status: String(propertyData.sale_status || 'Available') as 'Available' | 'Sold' | 'Reserved',
    is_hot: Boolean(propertyData.is_hot || false),
  };

  // Serialize để đảm bảo không có non-serializable values
  // JSON.parse(JSON.stringify()) sẽ:
  // - Loại bỏ Date objects (chuyển thành string ISO format)
  // - Loại bỏ undefined (chuyển thành null hoặc bỏ qua)
  // - Loại bỏ functions
  // - Giữ nguyên các primitive types (string, number, boolean, null)
  const serializedProperty = JSON.parse(JSON.stringify(property));

  return (
    <div className="min-h-screen bg-white pt-20">
      <NavbarLuxury />

      {/* Breadcrumb */}
      <div className="bg-gray-50 py-4 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-[#D4AF37] transition-colors">
              Trang chủ
            </Link>
            <span>/</span>
            <Link href="/#properties" className="hover:text-[#D4AF37] transition-colors">
              Bất động sản
            </Link>
            <span>/</span>
            <span className="text-[#1a1a1a] font-semibold">{property.title}</span>
          </div>
        </div>
      </div>

      <PropertyDetailContent property={serializedProperty} />
    </div>
  );
}
