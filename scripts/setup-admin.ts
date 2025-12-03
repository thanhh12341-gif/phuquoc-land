/**
 * Script để tạo tài khoản Admin đầu tiên
 * 
 * Cách sử dụng:
 * 1. Chạy: npx tsx scripts/setup-admin.ts
 * 2. Hoặc import và gọi hàm trong code
 */

import { createInitialAdmin } from '../lib/adminSetup';

async function main() {
  const email = process.argv[2] || 'admin@phuquocland.com';
  const password = process.argv[3] || '';

  if (!password) {
    console.error('❌ Vui lòng cung cấp mật khẩu:');
    console.log('Cách sử dụng: npx tsx scripts/setup-admin.ts <email> <password>');
    console.log('Ví dụ: npx tsx scripts/setup-admin.ts admin@example.com MySecurePassword123');
    process.exit(1);
  }

  try {
    console.log('🔄 Đang tạo tài khoản admin...');
    await createInitialAdmin(email, password);
    console.log('✅ Tài khoản admin đã được tạo thành công!');
    console.log(`📧 Email: ${email}`);
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Lỗi khi tạo tài khoản admin:', error.message);
    if (error.code === '23505') {
      console.log('⚠️  Email này đã tồn tại trong hệ thống');
    }
    process.exit(1);
  }
}

main();



