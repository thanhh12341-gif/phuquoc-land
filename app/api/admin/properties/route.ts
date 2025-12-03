import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabaseServer';
import { checkAdminAuth } from '@/lib/authHelpers.server';

// Helper function to sanitize data for client (convert Date to string, handle nulls)
function sanitizeProperty(property: any) {
  if (!property) return null;
  
  return {
    ...property,
    // Convert Date objects to ISO string
    created_at: property.created_at ? (typeof property.created_at === 'string' ? property.created_at : new Date(property.created_at).toISOString()) : null,
    updated_at: property.updated_at ? (typeof property.updated_at === 'string' ? property.updated_at : new Date(property.updated_at).toISOString()) : null,
    // Ensure all fields are properly serialized
    price: typeof property.price === 'number' ? property.price : Number(property.price) || 0,
    area: typeof property.area === 'number' ? property.area : Number(property.area) || 0,
    // Handle null/undefined for optional fields
    video_url: property.video_url || null,
    google_map_url: property.google_map_url || null,
    location_district: property.location_district || null,
    // Đảm bảo images luôn là mảng hoặc null
    images: Array.isArray(property.images) ? property.images : (property.images ? [property.images] : null),
  };
}

/**
 * GET /api/admin/properties
 * Lấy danh sách properties (chỉ admin)
 */
export async function GET() {
  try {
    // Check admin authentication
    const authResult = await checkAdminAuth();
    if (!authResult.authenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const supabase = await createServerClient();

    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ [GET PROPERTIES] Supabase error:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
        fullError: error
      });

      // Phân loại lỗi cụ thể
      if (error.code === '42P01') {
        return NextResponse.json(
          { 
            error: 'Bảng properties chưa được tạo',
            details: 'Vui lòng tạo bảng properties trong Supabase Dashboard',
            errorType: 'TABLE_NOT_EXISTS'
          },
          { status: 500 }
        );
      }

      if (error.code === 'PGRST301' || error.message?.includes('permission denied')) {
        return NextResponse.json(
          { 
            error: 'Không có quyền truy cập',
            details: 'Vui lòng kiểm tra RLS policies trong Supabase',
            errorType: 'PERMISSION_DENIED'
          },
          { status: 403 }
        );
      }

      return NextResponse.json(
        { 
          error: 'Không thể lấy dữ liệu properties',
          details: error.message || 'Lỗi không xác định',
          errorType: 'DATABASE_ERROR',
          errorCode: error.code
        },
        { status: 500 }
      );
    }

    // Sanitize data trước khi trả về
    const sanitizedData = (data || []).map(sanitizeProperty).filter(Boolean);

    return NextResponse.json({ data: sanitizedData });
  } catch (error: any) {
    console.error('GET properties error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/properties
 * Tạo property mới (chỉ admin)
 */
export async function POST(request: NextRequest) {
  try {
    // Check admin authentication
    const authResult = await checkAdminAuth();
    if (!authResult.authenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { 
      title, 
      location_district,
      price, 
      area, 
      description, 
      images,
      video_url,
      google_map_url,
      is_hot, 
      sale_status 
    } = body;

    // Validation - không cần location vì cột này không tồn tại trong database
    if (!title || !price || !area || !description) {
      return NextResponse.json(
        { error: 'Vui lòng điền đầy đủ thông tin bắt buộc' },
        { status: 400 }
      );
    }

    if (typeof price !== 'number' || price <= 0) {
      return NextResponse.json(
        { error: 'Giá phải là số dương' },
        { status: 400 }
      );
    }

    if (typeof area !== 'number' || area <= 0) {
      return NextResponse.json(
        { error: 'Diện tích phải là số dương' },
        { status: 400 }
      );
    }

    if (!['Available', 'Sold', 'Reserved'].includes(sale_status)) {
      return NextResponse.json(
        { error: 'Trạng thái không hợp lệ' },
        { status: 400 }
      );
    }

    const supabase = await createServerClient();

    const insertData: any = {
      title: title.trim(),
      price: Number(price),
      area: Number(area),
      description: description.trim(), // Chỉ dùng cột description trong database
      is_hot: Boolean(is_hot),
      sale_status: sale_status,
    };

    // Thêm các trường optional nếu có
    if (location_district) {
      insertData.location_district = location_district.trim();
    }
    // Xử lý images - chuyển đổi thành mảng JavaScript
    if (images !== undefined && images !== null) {
      if (Array.isArray(images)) {
        // Nếu đã là mảng, sử dụng trực tiếp
        insertData.images = images.filter(Boolean); // Loại bỏ các phần tử rỗng
      } else if (typeof images === 'string' && images.trim()) {
        // Nếu là chuỗi, chuyển đổi thành mảng
        const imageArray = images.split(',').map(url => url.trim()).filter(Boolean);
        insertData.images = imageArray.length > 0 ? imageArray : null;
      } else {
        insertData.images = null;
      }
    }
    if (video_url) {
      insertData.video_url = video_url.trim();
    }
    // Xử lý google_map_url - tên cột chính xác trong database
    if (google_map_url) {
      insertData.google_map_url = google_map_url.trim();
    }

    const { data, error } = await supabase
      .from('properties')
      .insert([insertData])
      .select();

    if (error) {
      console.error('❌ [POST PROPERTY] Supabase error:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
        fullError: error
      });
      
      if (error.code === 'PGRST301' || error.message?.includes('permission denied') || error.message?.includes('row-level security')) {
        return NextResponse.json(
          { 
            error: 'Không có quyền tạo property',
            details: 'Vui lòng kiểm tra RLS policies trong Supabase. Đảm bảo authenticated users có quyền INSERT vào bảng properties',
            errorType: 'PERMISSION_DENIED'
          },
          { status: 403 }
        );
      }

      if (error.code === '23505') {
        return NextResponse.json(
          { 
            error: 'Dữ liệu trùng lặp',
            details: error.message || 'Property với thông tin này đã tồn tại',
            errorType: 'DUPLICATE_ENTRY'
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { 
          error: 'Không thể tạo property',
          details: error.message || 'Lỗi không xác định. Vui lòng thử lại sau.',
          errorType: 'DATABASE_ERROR',
          errorCode: error.code
        },
        { status: 500 }
      );
    }

    // Sanitize data trước khi trả về
    const sanitizedData = data?.[0] ? sanitizeProperty(data[0]) : null;

    return NextResponse.json({
      success: true,
      data: sanitizedData,
    });
  } catch (error: any) {
    console.error('POST property error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

