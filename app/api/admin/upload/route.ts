import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, createServiceRoleClient } from '@/lib/supabaseServer';
import { checkAdminAuth } from '@/lib/authHelpers.server';

/**
 * POST /api/admin/upload
 * Upload file lên Supabase Storage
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

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = formData.get('folder') as string || 'properties';

    if (!file) {
      return NextResponse.json(
        { error: 'Không có file được tải lên' },
        { status: 400 }
      );
    }

    // Validate file type
    const fileType = file.type;
    const isImage = fileType.startsWith('image/');
    const isVideo = fileType.startsWith('video/');

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: 'File phải là ảnh hoặc video' },
        { status: 400 }
      );
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File không được vượt quá 50MB' },
        { status: 400 }
      );
    }

    // Sử dụng Service Role Client cho Storage operations để bypass RLS
    // Vì hệ thống dùng custom auth (admin_users), không dùng Supabase Auth
    // Service Role Client sẽ bypass RLS và cho phép upload
    // Client được tạo mới mỗi request để đảm bảo không có session cũ
    let supabase;
    try {
      supabase = createServiceRoleClient();
    } catch (error: any) {
      console.error('❌ [UPLOAD] Failed to create Service Role Client:', error.message);
      return NextResponse.json(
        { 
          error: 'Lỗi cấu hình Service Role Key',
          details: error.message || 'Vui lòng kiểm tra SUPABASE_SERVICE_ROLE_KEY trong .env.local',
          errorType: 'CONFIG_ERROR'
        },
        { status: 500 }
      );
    }

    // Tạo tên file unique
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const fileExt = file.name.split('.').pop();
    const fileName = `${folder}/${timestamp}-${randomString}.${fileExt}`;

    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload file lên Supabase Storage - sử dụng bucket property-assets
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('property-assets')
      .upload(fileName, buffer, {
        contentType: fileType,
        upsert: false,
      });

    if (uploadError) {
      console.error('❌ [UPLOAD] Supabase Storage error:', {
        message: uploadError.message,
        details: uploadError,
      });

      // Lấy error code một cách an toàn (nếu có)
      const errorCode = 'code' in uploadError ? (uploadError as any).code : undefined;

      // Kiểm tra các lỗi cụ thể
      if (uploadError.message?.includes('Bucket not found') || uploadError.message?.includes('does not exist')) {
        return NextResponse.json(
          { 
            error: 'Bucket chưa được tạo',
            details: 'Vui lòng tạo bucket "property-assets" trong Supabase Storage',
            errorType: 'BUCKET_NOT_FOUND'
          },
          { status: 500 }
        );
      }

      // Kiểm tra lỗi JWT/JWS
      if (uploadError.message?.includes('JWS') || 
          uploadError.message?.includes('JWT') || 
          uploadError.message?.includes('Protected Header') ||
          uploadError.message?.includes('invalid token')) {
        console.error('❌ [UPLOAD] JWT/JWS error:', {
          message: uploadError.message,
          code: errorCode,
          hint: 'Service Role Key có thể không hợp lệ hoặc format sai'
        });
        return NextResponse.json(
          { 
            error: 'Lỗi xác thực JWT',
            details: 'Service Role Key không hợp lệ. Vui lòng kiểm tra SUPABASE_SERVICE_ROLE_KEY trong .env.local. Key phải là JWT token hợp lệ từ Supabase Dashboard.',
            errorType: 'JWT_ERROR',
            errorCode: errorCode
          },
          { status: 500 }
        );
      }

      // Kiểm tra lỗi RLS
      if (uploadError.message?.includes('row-level security') || uploadError.message?.includes('RLS') || errorCode === '42501') {
        console.error('❌ [UPLOAD] RLS Policy error - Service Role Client should bypass RLS');
        return NextResponse.json(
          { 
            error: 'Lỗi quyền truy cập Storage',
            details: 'Vui lòng kiểm tra RLS policies cho bucket "property-assets". Đảm bảo SUPABASE_SERVICE_ROLE_KEY đã được cấu hình đúng trong .env.local',
            errorType: 'RLS_ERROR',
            errorCode: errorCode
          },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { 
          error: 'Không thể upload file',
          details: uploadError.message || 'Lỗi không xác định',
          errorType: 'UPLOAD_ERROR',
          errorCode: errorCode
        },
        { status: 500 }
      );
    }

    // Lấy public URL - sử dụng bucket property-assets
    const { data: urlData } = supabase.storage
      .from('property-assets')
      .getPublicUrl(fileName);

    const publicUrl = urlData.publicUrl;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: fileName,
      type: isImage ? 'image' : 'video',
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error.message || 'Lỗi không xác định'
      },
      { status: 500 }
    );
  }
}

