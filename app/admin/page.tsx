'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { checkAuthClient } from '@/lib/authHelpers.client';
import PropertiesManagement from '@/components/admin/PropertiesManagement';
import ContactsManagement from '@/components/admin/ContactsManagement';
import SiteConfigManagement from '@/components/admin/SiteConfigManagement';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'properties' | 'contacts' | 'site-config'>('properties');
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    async function checkAuth() {
      const authResult = await checkAuthClient();
      
      if (!authResult.authenticated) {
        router.push('/login?error=unauthorized&message=Vui lòng đăng nhập để truy cập trang quản trị');
        return;
      }

      setUser(authResult.user);
      setLoading(false);
    }

    checkAuth();

    // Check auth periodically (every 5 minutes)
    const interval = setInterval(async () => {
      const authResult = await checkAuthClient();
      if (!authResult.authenticated) {
        router.push('/login?error=unauthorized&message=Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại');
      }
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [router]);

  // Hiển thị thông báo từ URL params (từ login redirect hoặc update)
  useEffect(() => {
    const loginStatus = searchParams.get('login');
    const updatedStatus = searchParams.get('updated');
    const errorParam = searchParams.get('error');
    const messageParam = searchParams.get('message');

    if (loginStatus === 'success') {
      setNotification({
        type: 'success',
        message: 'Đăng nhập thành công! Chào mừng bạn đến với trang quản trị.'
      });
      
      // Xóa query param để không hiển thị lại khi refresh
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    } else if (updatedStatus === 'true') {
      setNotification({
        type: 'success',
        message: 'Cập nhật bất động sản thành công!'
      });
      
      // Xóa query param để không hiển thị lại khi refresh
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
      
      // Tự động ẩn thông báo sau 5 giây
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      
      return () => clearTimeout(timer);
    } else if (errorParam && messageParam) {
      setNotification({
        type: 'error',
        message: messageParam
      });
      
      // Xóa query param
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
      
      // Tự động ẩn thông báo sau 5 giây
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error('Logout error:', error);
      router.push('/login');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#D4AF37] mb-4"></div>
          <p className="text-gray-600">Đang kiểm tra quyền truy cập...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notification Banner */}
      {notification && (
        <div className={`fixed top-0 left-0 right-0 z-50 ${
          notification.type === 'success' 
            ? 'bg-green-500' 
            : 'bg-red-500'
        } text-white shadow-lg`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {notification.type === 'success' ? (
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-6 h-6"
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
                )}
                <p className="font-semibold">{notification.message}</p>
              </div>
              <button
                onClick={() => setNotification(null)}
                className="ml-4 p-1 hover:bg-white/20 rounded transition-colors"
                aria-label="Đóng thông báo"
              >
                <svg
                  className="w-5 h-5"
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
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className={`bg-white shadow-sm border-b border-gray-200 ${notification ? 'mt-16' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">
              Trang Quản Trị
            </h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">{user?.email}</span>
              <button
                onClick={handleSignOut}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition-colors"
              >
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('properties')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'properties'
                  ? 'border-[#D4AF37] text-[#D4AF37]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Quản lý Bất động sản
            </button>
            <button
              onClick={() => setActiveTab('contacts')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'contacts'
                  ? 'border-[#D4AF37] text-[#D4AF37]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Quản lý Liên hệ
            </button>
            <button
              onClick={() => setActiveTab('site-config')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'site-config'
                  ? 'border-[#D4AF37] text-[#D4AF37]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Cấu hình Website
            </button>
          </nav>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'properties' && <PropertiesManagement />}
        {activeTab === 'contacts' && <ContactsManagement />}
        {activeTab === 'site-config' && <SiteConfigManagement />}
      </main>
    </div>
  );
}
