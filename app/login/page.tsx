'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import NavbarLuxury from '@/components/NavbarLuxury';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();

  // Hiển thị thông báo lỗi từ URL params (từ middleware redirect)
  useEffect(() => {
    const urlError = searchParams.get('error');
    const urlMessage = searchParams.get('message');
    
    if (urlError === 'unauthorized' && urlMessage) {
      setError(urlMessage);
    }
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('🔐 [CLIENT] Attempting login for email:', email);
      
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      // Parse response
      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        console.error('❌ [CLIENT] Failed to parse response:', parseError);
        throw new Error('Không thể xử lý phản hồi từ server. Vui lòng thử lại.');
      }

      // Log response từ server
      console.log('📥 [CLIENT] Login response:', {
        ok: response.ok,
        status: response.status,
        success: data?.success,
        hasError: !!data?.error,
        errorType: data?.errorType,
        user: data?.user
      });

      // Kiểm tra nếu có lỗi (ưu tiên kiểm tra response.ok trước)
      if (!response.ok) {
        // Log chi tiết lỗi
        console.error('❌ [CLIENT] Login failed - HTTP error:', {
          status: response.status,
          error: data?.error,
          details: data?.details,
          errorType: data?.errorType,
          errorCode: data?.errorCode
        });

        // Hiển thị thông báo lỗi chi tiết
        const errorMessage = data?.details 
          ? `${data.error}\n${data.details}` 
          : data?.error || `Đăng nhập thất bại (HTTP ${response.status})`;
        
        setError(errorMessage);
        setLoading(false);
        return;
      }

      // Kiểm tra nếu có error trong data (ngay cả khi response.ok = true)
      if (data?.error) {
        console.error('❌ [CLIENT] Login failed - Data error:', {
          error: data.error,
          details: data.details,
          errorType: data.errorType
        });

        const errorMessage = data.details 
          ? `${data.error}\n${data.details}` 
          : data.error || 'Đăng nhập thất bại';
        
        setError(errorMessage);
        setLoading(false);
        return;
      }

      // Kiểm tra success - chỉ redirect nếu có cả success flag và user data
      if (data?.success === true && data?.user) {
        console.log('✅ [CLIENT] Login successful!', {
          userId: data.user.id,
          email: data.user.email
        });
        
        // Đảm bảo cookies đã được set bằng cách đợi một chút
        await new Promise(resolve => setTimeout(resolve, 200));
        
        // Redirect với thông báo thành công - sử dụng window.location.href để đảm bảo full page reload
        console.log('🔄 [CLIENT] Redirecting to /admin');
        window.location.href = '/admin?login=success';
        return; // Return ngay để không chạy code phía dưới
      }

      // Nếu đến đây nghĩa là response.ok = true nhưng không có success flag hoặc user data
      console.warn('⚠️ [CLIENT] Login response missing success flag or user data:', {
        success: data?.success,
        hasUser: !!data?.user,
        fullData: data
      });
      setError('Đăng nhập thành công nhưng thiếu thông tin người dùng. Vui lòng thử lại.');
      setLoading(false);
    } catch (err: any) {
      console.error('❌ [CLIENT] Login error:', err);
      setError(err.message || 'Đăng nhập thất bại. Vui lòng kiểm tra kết nối và thử lại.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <NavbarLuxury />
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="mt-6 text-center text-4xl font-bold bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">
              Đăng Nhập Admin
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Vui lòng đăng nhập để truy cập trang quản trị
            </p>
          </div>
          <form className="mt-8 space-y-6" onSubmit={handleLogin}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                <div className="flex items-start gap-2">
                  <svg
                    className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div className="flex-1">
                    <p className="font-semibold mb-1">Lỗi đăng nhập</p>
                    <p className="text-sm whitespace-pre-line">{error}</p>
                  </div>
                </div>
              </div>
            )}
            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-[#1a1a1a] mb-2">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all"
                  placeholder="admin@example.com"
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-[#1a1a1a] mb-2">
                  Mật khẩu
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-bold text-lg rounded-xl hover:shadow-lg transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
