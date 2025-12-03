import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerClient } from '@/lib/supabaseServer';

export async function GET() {
  try {
    // Trong Next.js 15+, cookies() trả về Promise và cần await
    const cookieStore = await cookies();
    const adminId = cookieStore.get('admin_id')?.value;
    const sessionToken = cookieStore.get('admin_session')?.value;

    if (!adminId || !sessionToken) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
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
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    if (!adminUser) {
      console.warn('⚠️ [AUTH CHECK] Admin user not found for ID:', adminId);
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: adminUser.id,
        email: adminUser.email,
      },
    });
  } catch (error) {
    console.error('Auth check error:', error);
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}

