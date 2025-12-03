import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Bảo vệ route /admin - chỉ cho phép khi có session cookie
  if (pathname.startsWith('/admin')) {
    const adminSession = request.cookies.get('admin_session');
    const adminId = request.cookies.get('admin_id');

    if (!adminSession || !adminId) {
      // Redirect về login với thông báo lỗi
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('error', 'unauthorized');
      loginUrl.searchParams.set('message', 'Vui lòng đăng nhập để truy cập trang quản trị');
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
  ],
};

