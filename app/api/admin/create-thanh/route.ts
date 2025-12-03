import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { supabase } from '@/lib/supabaseClient';

export async function POST(request: NextRequest) {
  try {
    const email = 'thanh@gmail.com';
    const password = '123456';

    // Hash password với bcrypt
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Kiểm tra xem email đã tồn tại chưa
    const { data: existingUser } = await supabase
      .from('admin_users')
      .select('id, email')
      .eq('email', email)
      .single();

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: 'Email này đã tồn tại trong hệ thống',
          message: 'Tài khoản admin với email "thanh@gmail.com" đã được tạo trước đó. Bạn có thể đăng nhập ngay.',
        },
        { status: 400 }
      );
    }

    // Insert vào bảng admin_users
    const { data, error } = await supabase
      .from('admin_users')
      .insert([
        {
          email: email,
          password_hash: passwordHash,
          created_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) {
      console.error('Supabase error:', error);
      
      // Kiểm tra lỗi bảng không tồn tại
      if (error.message?.includes('relation "admin_users" does not exist') || 
          error.code === '42P01') {
        return NextResponse.json(
          {
            success: false,
            error: 'Bảng admin_users chưa được tạo trong Supabase',
            message: 'Vui lòng tạo bảng admin_users trong Supabase Dashboard trước.',
            sql: `
CREATE TABLE IF NOT EXISTS admin_users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
            `,
          },
          { status: 500 }
        );
      }

      // Kiểm tra lỗi duplicate
      if (error.code === '23505') {
        return NextResponse.json(
          {
            success: false,
            error: 'Email này đã tồn tại',
            message: 'Tài khoản admin với email "thanh@gmail.com" đã được tạo trước đó.',
          },
          { status: 400 }
        );
      }

      throw error;
    }

    return NextResponse.json({
      success: true,
      message: '✅ Tài khoản admin đã được tạo thành công!',
      data: {
        email: email,
        id: data?.[0]?.id,
      },
    });
  } catch (error: any) {
    console.error('Error creating admin:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Đã xảy ra lỗi khi tạo tài khoản admin',
        message: 'Vui lòng kiểm tra lại cấu hình Supabase và thử lại.',
      },
      { status: 500 }
    );
  }
}

// Cho phép GET request để dễ test
export async function GET(request: NextRequest) {
  return POST(request);
}

