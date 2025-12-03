'use client';

import { useState, useEffect } from 'react';

export default function CreateAdminPage() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function createAdmin() {
      try {
        setStatus('loading');
        setMessage('Đang tạo tài khoản admin...');

        // Gọi API để tạo admin
        const response = await fetch('/api/admin/create-thanh', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();

        if (response.ok) {
          setStatus('success');
          setMessage(data.message || '✅ Tài khoản admin đã được tạo thành công!');
        } else {
          setStatus('error');
          setMessage(data.error || '❌ Lỗi khi tạo tài khoản admin');
        }
      } catch (error: any) {
        setStatus('error');
        setMessage(`❌ Lỗi: ${error.message}`);
      }
    }

    createAdmin();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Tạo Tài Khoản Admin
          </h1>
          <p className="text-gray-600">
            Đang xử lý yêu cầu...
          </p>
        </div>

        <div className="space-y-4">
          {status === 'loading' && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-4 border-[#D4AF37] border-t-transparent mb-4"></div>
              <p className="text-gray-700">{message}</p>
            </div>
          )}

          {status === 'success' && (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <p className="text-green-700 font-semibold mb-4">{message}</p>
              <div className="bg-gray-50 rounded-lg p-4 text-left space-y-2">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Email:</span> thanh@gmail.com
                </p>
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Password:</span> 123456
                </p>
              </div>
              <a
                href="/login"
                className="inline-block mt-6 px-6 py-3 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-semibold rounded-lg hover:shadow-lg transition-all"
              >
                Đi đến trang đăng nhập
              </a>
            </div>
          )}

          {status === 'error' && (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
                <svg
                  className="w-8 h-8 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <p className="text-red-700 font-semibold mb-4">{message}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-all"
              >
                Thử lại
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

