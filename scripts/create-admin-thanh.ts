/**
 * Script tự động tạo tài khoản Admin
 * Email: thanh
 * Password: 123456
 */

import { createInitialAdmin } from '../lib/adminSetup';

async function main() {
  const email = 'thanh@gmail.com';
  const password = '123456';

  try {
    console.log('🔄 Đang tạo tài khoản admin...');
    console.log(`📧 Email: ${email}`);
    
    await createInitialAdmin(email, password);
    
    console.log('✅ Tài khoản admin đã được tạo thành công!');
    console.log(`📧 Email: ${email}`);
    console.log(`🔑 Password: ${password}`);
    console.log('\n💡 Bạn có thể đăng nhập tại: http://localhost:3000/login');
    
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Lỗi khi tạo tài khoản admin:', error.message);
    
    if (error.code === '23505') {
      console.log('⚠️  Email này đã tồn tại trong hệ thống');
      console.log('💡 Nếu muốn tạo lại, hãy xóa tài khoản cũ trong Supabase Dashboard');
    } else if (error.message?.includes('relation "admin_users" does not exist')) {
      console.log('⚠️  Bảng admin_users chưa được tạo trong Supabase');
      console.log('💡 Hãy chạy SQL sau trong Supabase Dashboard:');
      console.log(`
CREATE TABLE IF NOT EXISTS admin_users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
      `);
    }
    
    process.exit(1);
  }
}

main();

