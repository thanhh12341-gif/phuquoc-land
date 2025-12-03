import { cookies } from 'next/headers';
import { createServerClient } from './supabaseServer';

/**
 * Kiểm tra xem user có đang đăng nhập không (Server-side only)
 * Chỉ sử dụng trong Server Components hoặc Server Actions
 */
export async function checkAdminAuth() {
  try {
    // Trong Next.js 15+, cookies() trả về Promise và cần await
    const cookieStore = await cookies();
    const adminId = cookieStore.get('admin_id')?.value;
    const sessionToken = cookieStore.get('admin_session')?.value;

    if (!adminId || !sessionToken) {
      return { authenticated: false, user: null };
    }

    // Tạo Supabase Server Client (async function trong Next.js 15+)
    const supabase = await createServerClient();

    // Kiểm tra admin user có tồn tại không
    const { data: adminUser, error } = await supabase
      .from('admin_users')
      .select('id, email')
      .eq('id', adminId)
      .single();

    if (error) {
      console.error('❌ [AUTH CHECK] Supabase error:', {
        message: error.message,
        code: error.code,
        details: error.details
      });
      return { authenticated: false, user: null };
    }

    if (error || !adminUser) {
      return { authenticated: false, user: null };
    }

    return {
      authenticated: true,
      user: {
        id: adminUser.id,
        email: adminUser.email,
      },
    };
  } catch (error) {
    console.error('Auth check error:', error);
    return { authenticated: false, user: null };
  }
}

