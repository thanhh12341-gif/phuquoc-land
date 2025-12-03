import { NextResponse } from 'next/server';

export async function POST() {
  try {
    // Tạo response
    const response = NextResponse.json({ success: true });
    
    // Xóa session cookies bằng cách set với giá trị rỗng và expires trong quá khứ
    response.cookies.set('admin_session', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: new Date(0), // Expire immediately
      maxAge: 0,
    });

    response.cookies.set('admin_id', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: new Date(0), // Expire immediately
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Đã xảy ra lỗi khi đăng xuất' },
      { status: 500 }
    );
  }
}

