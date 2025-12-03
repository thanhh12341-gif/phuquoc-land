import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { createServerClient } from '@/lib/supabaseServer';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // Log thông tin đăng nhập (không log password)
    console.log('🔐 [LOGIN] Attempting login for email:', email);
    console.log('🔐 [LOGIN] Password provided:', password ? 'Yes' : 'No');

    if (!email || !password) {
      console.warn('⚠️ [LOGIN] Missing email or password');
      return NextResponse.json(
        { 
          error: 'Email và mật khẩu là bắt buộc',
          details: !email ? 'Email không được để trống' : 'Mật khẩu không được để trống'
        },
        { status: 400 }
      );
    }

    // Tạo Supabase Server Client (async function trong Next.js 15+)
    const supabase = await createServerClient();

    // Tìm admin user trong database
    console.log('🔍 [LOGIN] Querying admin_users table for email:', email);
    const { data: adminUser, error: dbError } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', email)
      .single();

    // Log chi tiết lỗi từ Supabase
    if (dbError) {
      console.error('❌ [LOGIN] Supabase query error:', {
        message: dbError.message,
        details: dbError.details,
        hint: dbError.hint,
        code: dbError.code,
        fullError: dbError
      });

      // Phân loại lỗi cụ thể
      if (dbError.code === 'PGRST116') {
        // No rows returned
        console.warn('⚠️ [LOGIN] Email not found in database:', email);
        return NextResponse.json(
          { 
            error: 'Email không tồn tại trong hệ thống',
            details: 'Không tìm thấy tài khoản admin với email này. Vui lòng kiểm tra lại email hoặc liên hệ quản trị viên.',
            errorType: 'EMAIL_NOT_FOUND'
          },
          { status: 401 }
        );
      }

      if (dbError.code === '42P01') {
        // Table does not exist
        console.error('❌ [LOGIN] Table admin_users does not exist');
        return NextResponse.json(
          { 
            error: 'Lỗi cấu hình database',
            details: 'Bảng admin_users chưa được tạo. Vui lòng liên hệ quản trị viên hệ thống.',
            errorType: 'TABLE_NOT_EXISTS'
          },
          { status: 500 }
        );
      }

      // Lỗi khác từ Supabase
      return NextResponse.json(
        { 
          error: 'Lỗi kết nối database',
          details: dbError.message || 'Không thể truy vấn database. Vui lòng thử lại sau.',
          errorType: 'DATABASE_ERROR',
          errorCode: dbError.code
        },
        { status: 500 }
      );
    }

    if (!adminUser) {
      console.warn('⚠️ [LOGIN] Admin user not found for email:', email);
      return NextResponse.json(
        { 
          error: 'Email không tồn tại trong hệ thống',
          details: 'Không tìm thấy tài khoản admin với email này.',
          errorType: 'EMAIL_NOT_FOUND'
        },
        { status: 401 }
      );
    }

    console.log('✅ [LOGIN] Admin user found, ID:', adminUser.id);
    console.log('🔐 [LOGIN] Verifying password...');

    // So sánh password với hash
    console.log('🔐 [LOGIN] Comparing password...');
    console.log('🔐 [LOGIN] Password hash from DB:', adminUser.password_hash ? 'Exists' : 'Missing');
    
    const isPasswordValid = await bcrypt.compare(password, adminUser.password_hash);

    console.log('🔐 [LOGIN] Password comparison result:', isPasswordValid);

    if (!isPasswordValid) {
      console.warn('⚠️ [LOGIN] Invalid password for email:', email);
      console.warn('⚠️ [LOGIN] Password provided length:', password.length);
      return NextResponse.json(
        { 
          error: 'Mật khẩu không đúng',
          details: 'Mật khẩu bạn nhập không khớp với tài khoản. Vui lòng kiểm tra lại.',
          errorType: 'INVALID_PASSWORD'
        },
        { status: 401 }
      );
    }

    console.log('✅ [LOGIN] Password verified successfully');

    // Tạo session token (có thể dùng JWT hoặc random string)
    const sessionToken = `${Date.now()}-${Math.random().toString(36).substring(7)}`;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 ngày

    // Set cookies thông qua response headers (cách đúng cho API Routes)
    const isProduction = process.env.NODE_ENV === 'production';
    
    // Tạo response với JSON data
    const response = NextResponse.json({
      success: true,
      user: {
        id: adminUser.id,
        email: adminUser.email,
      },
    }, { status: 200 });

    // Set admin_session cookie
    response.cookies.set('admin_session', sessionToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      expires: expiresAt,
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
    });

    // Set admin_id cookie
    response.cookies.set('admin_id', adminUser.id.toString(), {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      expires: expiresAt,
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
    });

    // Kiểm tra quyền Admin: Tất cả user trong bảng admin_users đều có quyền Admin
    // (Vì hệ thống này chỉ có bảng admin_users, không có phân quyền phức tạp)
    console.log('✅ [LOGIN] Admin user verified, ID:', adminUser.id);
    console.log('✅ [LOGIN] Login successful, creating session for user:', adminUser.email);
    console.log('🍪 [LOGIN] Cookies set:', {
      admin_session: sessionToken.substring(0, 20) + '...',
      admin_id: adminUser.id.toString()
    });
    console.log('📤 [LOGIN] Returning success response with status 200');

    return response;
  } catch (error: any) {
    console.error('❌ [LOGIN] Unexpected error:', {
      message: error?.message || 'Unknown error',
      stack: error?.stack,
      name: error?.name,
      fullError: error
    });
    
    return NextResponse.json(
      { 
        error: 'Đã xảy ra lỗi khi đăng nhập',
        details: error?.message || 'Lỗi không xác định. Vui lòng thử lại sau.',
        errorType: 'UNEXPECTED_ERROR'
      },
      { status: 500 }
    );
  }
}

