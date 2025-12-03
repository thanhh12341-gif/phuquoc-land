import bcrypt from 'bcryptjs';
import { supabase } from './supabaseClient';

/**
 * Tạo tài khoản Admin đầu tiên
 * Chạy hàm này một lần để tạo admin ban đầu
 * 
 * @param email - Email của admin
 * @param password - Mật khẩu gốc (sẽ được hash)
 */
export async function createInitialAdmin(email: string, password: string) {
  try {
    // Hash password với bcrypt
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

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
      throw error;
    }

    console.log('✅ Admin user created successfully:', data);
    return { success: true, data };
  } catch (error: any) {
    console.error('❌ Error creating admin user:', error);
    throw error;
  }
}

// Uncomment và chạy một lần để tạo admin đầu tiên
// createInitialAdmin('admin@example.com', 'your-secure-password')
//   .then(() => console.log('Admin created!'))
//   .catch(console.error);



