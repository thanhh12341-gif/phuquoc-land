import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabaseServer';
import { checkAdminAuth } from '@/lib/authHelpers.server';

// Helper function to sanitize data for client
function sanitizeProperty(property: any) {
  if (!property) return null;
  
  return {
    ...property,
    created_at: property.created_at ? (typeof property.created_at === 'string' ? property.created_at : new Date(property.created_at).toISOString()) : null,
    updated_at: property.updated_at ? (typeof property.updated_at === 'string' ? property.updated_at : new Date(property.updated_at).toISOString()) : null,
    price: typeof property.price === 'number' ? property.price : Number(property.price) || 0,
    area: typeof property.area === 'number' ? property.area : Number(property.area) || 0,
    video_url: property.video_url || null,
    google_map_url: property.google_map_url || null,
    location_district: property.location_district || null,
    // Đảm bảo images luôn là mảng hoặc null
    images: Array.isArray(property.images) ? property.images : (property.images ? [property.images] : null),
  };
}

/**
 * GET /api/admin/properties/[id]
 * Lấy thông tin một property (chỉ admin)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check admin authentication
    const authResult = await checkAdminAuth();
    if (!authResult.authenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;

    const supabase = await createServerClient();

    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('❌ [GET PROPERTY] Supabase error:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
        fullError: error
      });
      
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { 
            error: 'Property không tồn tại',
            details: 'Không tìm thấy property với ID này',
            errorType: 'NOT_FOUND'
          },
          { status: 404 }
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
          error: 'Không thể lấy dữ liệu property',
          details: error.message || 'Lỗi không xác định',
          errorType: 'DATABASE_ERROR',
          errorCode: error.code
        },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { 
          error: 'Property không tồn tại',
          details: 'Không tìm thấy property với ID này',
          errorType: 'NOT_FOUND'
        },
        { status: 404 }
      );
    }

    // Sanitize data trước khi trả về
    const sanitizedData = sanitizeProperty(data);

    return NextResponse.json({
      success: true,
      data: sanitizedData,
    });
  } catch (error: any) {
    console.error('GET property error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/properties/[id]
 * Cập nhật property (chỉ admin)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check admin authentication
    const authResult = await checkAdminAuth();
    if (!authResult.authenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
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

    const updateData: any = {
      title: title.trim(),
      price: Number(price),
      area: Number(area),
      description: description.trim(), // Chỉ dùng cột description trong database
      is_hot: Boolean(is_hot),
      sale_status: sale_status,
    };

    // Thêm các trường optional nếu có
    if (location_district !== undefined) {
      updateData.location_district = location_district?.trim() || null;
    }
    // Xử lý images - chuyển đổi thành mảng JavaScript
    if (images !== undefined) {
      if (images === null || images === '') {
        updateData.images = null;
      } else if (Array.isArray(images)) {
        // Nếu đã là mảng, sử dụng trực tiếp
        updateData.images = images.filter(Boolean); // Loại bỏ các phần tử rỗng
      } else if (typeof images === 'string') {
        // Nếu là chuỗi, chuyển đổi thành mảng
        const imageArray = images.split(',').map(url => url.trim()).filter(Boolean);
        updateData.images = imageArray.length > 0 ? imageArray : null;
      } else {
        updateData.images = null;
      }
    }
    if (video_url !== undefined) {
      updateData.video_url = video_url?.trim() || null;
    }
    // Xử lý google_map_url - tên cột chính xác trong database
    if (google_map_url !== undefined) {
      updateData.google_map_url = google_map_url?.trim() || null;
    }

    const { data, error } = await supabase
      .from('properties')
      .update(updateData)
      .eq('id', id)
      .select();

    if (error) {
      console.error('❌ [PUT PROPERTY] Supabase error:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
        fullError: error
      });
      
      if (error.code === 'PGRST301' || error.message?.includes('permission denied') || error.message?.includes('row-level security')) {
        return NextResponse.json(
          { 
            error: 'Không có quyền cập nhật property',
            details: 'Vui lòng kiểm tra RLS policies trong Supabase. Đảm bảo authenticated users có quyền UPDATE vào bảng properties',
            errorType: 'PERMISSION_DENIED'
          },
          { status: 403 }
        );
      }

      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { 
            error: 'Property không tồn tại',
            details: 'Không tìm thấy property với ID này',
            errorType: 'NOT_FOUND'
          },
          { status: 404 }
        );
      }

      return NextResponse.json(
        { 
          error: 'Không thể cập nhật property',
          details: error.message || 'Lỗi không xác định. Vui lòng thử lại sau.',
          errorType: 'DATABASE_ERROR',
          errorCode: error.code
        },
        { status: 500 }
      );
    }

    if (!data || data.length === 0) {
      return NextResponse.json(
        { 
          error: 'Property không tồn tại',
          details: 'Không tìm thấy property với ID này',
          errorType: 'NOT_FOUND'
        },
        { status: 404 }
      );
    }

    // Sanitize data trước khi trả về
    const sanitizedData = sanitizeProperty(data[0]);

    return NextResponse.json({
      success: true,
      data: sanitizedData,
    });
  } catch (error: any) {
    console.error('PUT property error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/properties/[id]
 * Xóa property (chỉ admin)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check admin authentication
    const authResult = await checkAdminAuth();
    if (!authResult.authenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;

    const supabase = await createServerClient();

    const { error } = await supabase
      .from('properties')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('❌ [DELETE PROPERTY] Supabase error:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
        fullError: error
      });
      
      if (error.code === 'PGRST301' || error.message?.includes('permission denied') || error.message?.includes('row-level security')) {
        return NextResponse.json(
          { 
            error: 'Không có quyền xóa property',
            details: 'Vui lòng kiểm tra RLS policies trong Supabase. Đảm bảo authenticated users có quyền DELETE vào bảng properties',
            errorType: 'PERMISSION_DENIED'
          },
          { status: 403 }
        );
      }

      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { 
            error: 'Property không tồn tại',
            details: 'Không tìm thấy property với ID này',
            errorType: 'NOT_FOUND'
          },
          { status: 404 }
        );
      }

      return NextResponse.json(
        { 
          error: 'Không thể xóa property',
          details: error.message || 'Lỗi không xác định. Vui lòng thử lại sau.',
          errorType: 'DATABASE_ERROR',
          errorCode: error.code
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Property đã được xóa thành công',
    });
  } catch (error: any) {
    console.error('DELETE property error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

