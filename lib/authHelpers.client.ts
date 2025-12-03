/**
 * Kiểm tra auth từ client-side
 * Chỉ sử dụng trong Client Components
 */
export async function checkAuthClient() {
  try {
    const response = await fetch('/api/auth/check', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });

    if (!response.ok) {
      return { authenticated: false, user: null };
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Auth check error:', error);
    return { authenticated: false, user: null };
  }
}



