import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

/**
 * Tạo Supabase Client cho Server Side (Server Actions, API Routes)
 * Sử dụng cookies() từ next/headers để đảm bảo hoạt động đúng trong Server Components
 * 
 * Lưu ý: Trong Next.js 15+, cookies() trả về Promise và cần await
 */
export async function createServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables');
  }

  // Trong Next.js 15+, cookies() trả về Promise và cần await
  // Tạo client với cookies context (mặc dù không dùng Supabase Auth, nhưng đảm bảo tương thích)
  const cookieStore = await cookies();
  
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Tạo Supabase Client với Service Role Key cho Storage Operations
 * Sử dụng khi cần bypass RLS hoặc thực hiện operations yêu cầu authenticated
 * 
 * Lưu ý: Service Role Key có quyền cao, chỉ sử dụng trong Server-side và cẩn thận
 * Client này được tạo mới mỗi lần gọi để đảm bảo không có session cũ
 */
export function createServiceRoleClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL environment variable');
  }

  if (!serviceRoleKey) {
    throw new Error(
      'Missing SUPABASE_SERVICE_ROLE_KEY environment variable. ' +
      'Please set SUPABASE_SERVICE_ROLE_KEY in .env.local. ' +
      'Get it from Supabase Dashboard → Settings → API → service_role key'
    );
  }

  // Validate Service Role Key format (should start with eyJ)
  if (!serviceRoleKey.startsWith('eyJ')) {
    throw new Error(
      'Invalid SUPABASE_SERVICE_ROLE_KEY format. ' +
      'Service Role Key should be a JWT token starting with "eyJ". ' +
      'Please check your .env.local file.'
    );
  }

  // Service Role Client bypass RLS và có quyền cao
  // Tạo client mới mỗi lần, không persist session, không auto refresh
  // Không truyền cookies để tránh lỗi JWT parsing
  // Supabase Client tự động sử dụng serviceRoleKey làm Authorization header
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

