'use client';

import { useState, useEffect } from 'react';

interface Property {
  id: number;
  title: string;
  location_district?: string | null;
  price: number;
  area: number;
  description: string;
  images?: string | null;
  video_url?: string | null;
  google_map_url?: string | null;
  is_hot: boolean;
  sale_status: 'Available' | 'Sold' | 'Reserved';
  created_at: string;
}

export default function PropertiesManagement() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    location_district: '',
    price: '',
    area: '',
    description: '',
    images: '',
    video_url: '',
    google_map_url: '',
    is_hot: false,
    sale_status: 'Available' as 'Available' | 'Sold' | 'Reserved',
  });

  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Danh sách quận/huyện cố định
  const districts = ['An Thới', 'Gành Dầu', 'Dương Đông', 'Hàm Ninh', 'Cửa Cạn', 'Bãi Thơm', 'Cửa Dương', 'Thổ Châu'];

  useEffect(() => {
    fetchProperties();
  }, []);

  async function fetchProperties() {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/properties', {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch properties');
      }

      const result = await response.json();
      setProperties(result.data || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
      setError('Không thể tải danh sách properties');
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setUploading(true);
    setError('');

    try {
      // Validation - không cần location vì cột này không tồn tại trong database
      if (!formData.title.trim() || !formData.description.trim()) {
        setError('Vui lòng điền đầy đủ thông tin bắt buộc');
        setSubmitting(false);
        setUploading(false);
        return;
      }

      const priceNum = parseFloat(formData.price);
      const areaNum = parseFloat(formData.area);

      if (isNaN(priceNum) || priceNum <= 0) {
        setError('Giá phải là số dương');
        setSubmitting(false);
        setUploading(false);
        return;
      }

      if (isNaN(areaNum) || areaNum <= 0) {
        setError('Diện tích phải là số dương');
        setSubmitting(false);
        setUploading(false);
        return;
      }

      // Upload images nếu có
      let imageUrls: string[] = [];
      if (imageFiles.length > 0) {
        const uploadPromises = imageFiles.map(async (file) => {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('folder', 'properties/images');

          const uploadResponse = await fetch('/api/admin/upload', {
            method: 'POST',
            credentials: 'include',
            body: formData,
          });

          const uploadResult = await uploadResponse.json();
          if (!uploadResponse.ok) {
            throw new Error(uploadResult.error || 'Lỗi upload ảnh');
          }
          return uploadResult.url;
        });

        imageUrls = await Promise.all(uploadPromises);
      } else if (formData.images) {
        // Nếu không có file mới nhưng có URL cũ, giữ nguyên
        // Xử lý cả mảng và chuỗi
        if (Array.isArray(formData.images)) {
          // Nếu đã là mảng, sử dụng trực tiếp
          imageUrls = formData.images.filter((url: any) => url && typeof url === 'string' && url.trim());
        } else if (typeof formData.images === 'string' && formData.images.trim()) {
          // Nếu là chuỗi, split bằng dấu phẩy
          imageUrls = formData.images.split(',').map(url => url.trim()).filter(Boolean);
        }
      }

      // Upload video nếu có
      let videoUrl: string | null = null;
      if (videoFile) {
        const formData = new FormData();
        formData.append('file', videoFile);
        formData.append('folder', 'properties/videos');

        const uploadResponse = await fetch('/api/admin/upload', {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });

        const uploadResult = await uploadResponse.json();
        if (!uploadResponse.ok) {
          throw new Error(uploadResult.error || 'Lỗi upload video');
        }
        videoUrl = uploadResult.url;
      } else if (formData.video_url && formData.video_url.trim()) {
        // Nếu không có file mới nhưng có URL cũ, giữ nguyên
        videoUrl = formData.video_url.trim();
      }

      setUploading(false);

      const propertyData = {
        title: formData.title.trim(),
        location_district: formData.location_district || null,
        price: priceNum,
        area: areaNum,
        description: formData.description.trim(),
        // Gửi images dưới dạng mảng JavaScript (ngay cả khi chỉ có 1 URL)
        images: imageUrls.length > 0 ? imageUrls : null,
        video_url: videoUrl,
        google_map_url: formData.google_map_url ? (formData.google_map_url.trim() || null) : null,
        is_hot: formData.is_hot,
        sale_status: formData.sale_status,
      };

      let response;
      if (editingProperty) {
        // Update
        response = await fetch(`/api/admin/properties/${editingProperty.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(propertyData),
        });
      } else {
        // Create
        response = await fetch('/api/admin/properties', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(propertyData),
        });
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.details || 'Có lỗi xảy ra khi lưu dữ liệu');
      }

      setShowForm(false);
      setEditingProperty(null);
      setImageFiles([]);
      setVideoFile(null);
      setFormData({
        title: '',
        location_district: '',
        price: '',
        area: '',
        description: '',
        images: '',
        video_url: '',
        google_map_url: '',
        is_hot: false,
        sale_status: 'Available',
      });
      setError('');
      fetchProperties();
    } catch (error: any) {
      console.error('Error saving property:', error);
      setError(error.message || 'Có lỗi xảy ra khi lưu dữ liệu');
      setUploading(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (property: Property) => {
    // Redirect to edit page instead of inline editing
    window.location.href = `/admin/properties/edit/${property.id}`;
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa bất động sản này?')) return;

    try {
      const response = await fetch(`/api/admin/properties/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Có lỗi xảy ra khi xóa dữ liệu');
      }

      fetchProperties();
    } catch (error: any) {
      console.error('Error deleting property:', error);
      alert(error.message || 'Có lỗi xảy ra khi xóa dữ liệu');
    }
  };

  if (loading) {
    return <div className="text-center py-12">Đang tải...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-[#1a1a1a]">Quản lý Bất động sản</h2>
        <button
          onClick={() => {
            setEditingProperty(null);
            setFormData({
              title: '',
              price: '',
              area: '',
              description: '',
              is_hot: false,
              sale_status: 'Available',
            });
            setShowForm(true);
            setError('');
          }}
          className="px-6 py-2 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-semibold rounded-lg hover:shadow-lg transition-all"
        >
          + Thêm mới
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-200">
          <h3 className="text-xl font-bold mb-4">
            {editingProperty ? 'Chỉnh sửa' : 'Thêm mới'} Bất động sản
          </h3>
          
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
              <p className="font-semibold">{error}</p>
              {error.includes('RLS') && (
                <p className="text-sm mt-2 text-red-600">
                  Lưu ý: Vui lòng kiểm tra cấu hình Row Level Security (RLS) trong Supabase. Xem file RLS_SETUP.md để biết cách cấu hình.
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Tiêu đề *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none"
                  disabled={submitting}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Quận/Huyện</label>
                <select
                  value={formData.location_district}
                  onChange={(e) => setFormData({ ...formData, location_district: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none"
                  disabled={submitting}
                >
                  <option value="">-- Chọn Quận/Huyện --</option>
                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Giá (VNĐ) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1000000"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none"
                  disabled={submitting}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Diện tích (m²) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none"
                  disabled={submitting}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Trạng thái *</label>
                <select
                  value={formData.sale_status}
                  onChange={(e) => setFormData({ ...formData, sale_status: e.target.value as any })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none"
                  disabled={submitting}
                >
                  <option value="Available">Có sẵn</option>
                  <option value="Sold">Đã bán</option>
                  <option value="Reserved">Đã đặt cọc</option>
                </select>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_hot"
                  checked={formData.is_hot}
                  onChange={(e) => setFormData({ ...formData, is_hot: e.target.checked })}
                  className="w-5 h-5 text-[#D4AF37] rounded focus:ring-[#D4AF37]"
                  disabled={submitting}
                />
                <label htmlFor="is_hot" className="ml-2 text-sm font-semibold">
                  Đánh dấu Hot
                </label>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Mô tả ngắn *</label>
              <textarea
                required
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none resize-none"
                placeholder="Mô tả ngắn gọn về bất động sản..."
                disabled={submitting}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Ảnh (có thể chọn nhiều)</label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  setImageFiles(files);
                }}
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none"
                disabled={submitting || uploading}
              />
              {imageFiles.length > 0 && (
                <p className="text-xs text-gray-600 mt-2">
                  Đã chọn {imageFiles.length} ảnh: {imageFiles.map(f => f.name).join(', ')}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Video</label>
              <input
                type="file"
                accept="video/*"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setVideoFile(file);
                }}
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none"
                disabled={submitting || uploading}
              />
              {videoFile && (
                <p className="text-xs text-gray-600 mt-2">
                  Đã chọn: {videoFile.name} ({(videoFile.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Link Google Map</label>
              <input
                type="url"
                value={formData.google_map_url}
                onChange={(e) => setFormData({ ...formData, google_map_url: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none"
                placeholder="https://maps.google.com/..."
                disabled={submitting || uploading}
              />
            </div>
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={submitting || uploading}
                className="px-6 py-2 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'Đang upload file...' : submitting ? 'Đang lưu...' : editingProperty ? 'Cập nhật' : 'Thêm mới'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingProperty(null);
                  setError('');
                }}
                disabled={submitting}
                className="px-6 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      {error && !showForm && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          <p>{error}</p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Tiêu đề</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Vị trí</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Giá</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Trạng thái</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Hot</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {properties.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  Chưa có bất động sản nào
                </td>
              </tr>
            ) : (
              properties.map((property) => (
                <tr key={property.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {property.title}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {property.location_district || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {(property.price / 1000000000).toFixed(1)} tỷ
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        property.sale_status === 'Available'
                          ? 'bg-green-100 text-green-800'
                          : property.sale_status === 'Sold'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {property.sale_status === 'Available'
                        ? 'Có sẵn'
                        : property.sale_status === 'Sold'
                        ? 'Đã bán'
                        : 'Đã đặt cọc'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {property.is_hot ? '✓' : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => {
                        window.location.href = `/admin/properties/edit/${property.id}`;
                      }}
                      className="text-[#D4AF37] hover:text-[#C9A961] mr-4"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(property.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
