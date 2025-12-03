'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

interface Property {
  id: number;
  title: string;
  location_district?: string | null;
  price: number;
  area: number;
  description: string;
  is_hot: boolean;
  sale_status: 'Available' | 'Sold' | 'Reserved';
  images?: string | null;
  video_url?: string | null;
  google_map_url?: string | null;
  created_at: string;
}

export default function EditPropertyPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [property, setProperty] = useState<Property | null>(null);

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
    if (id) {
      fetchProperty();
    }
  }, [id]);

  async function fetchProperty() {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`/api/admin/properties/${id}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Không thể tải dữ liệu property');
      }

      const result = await response.json();
      const propertyData = result.data;

      if (!propertyData) {
        throw new Error('Property không tồn tại');
      }

      setProperty(propertyData);
      setFormData({
        title: propertyData.title || '',
        location_district: propertyData.location_district || '',
        price: propertyData.price?.toString() || '',
        area: propertyData.area?.toString() || '',
        description: propertyData.description || '',
        // Convert images array to comma-separated string for form display
        images: Array.isArray(propertyData.images) 
          ? propertyData.images.filter(Boolean).join(', ') 
          : (propertyData.images || ''),
        video_url: propertyData.video_url || propertyData.video_url || '',
        google_map_url: propertyData.google_map_url || '',
        is_hot: propertyData.is_hot || false,
        sale_status: propertyData.sale_status || 'Available',
      });
    } catch (error: any) {
      console.error('Error fetching property:', error);
      setError(error.message || 'Không thể tải dữ liệu property');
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

      const response = await fetch(`/api/admin/properties/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(propertyData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.details || 'Có lỗi xảy ra khi cập nhật dữ liệu');
      }

      // Redirect về trang admin sau khi thành công
      router.push('/admin?updated=true');
    } catch (error: any) {
      console.error('Error updating property:', error);
      setError(error.message || 'Có lỗi xảy ra khi cập nhật dữ liệu');
      setUploading(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D4AF37] mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (error && !property) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-6">
          <div className="text-center">
            <div className="text-red-500 text-5xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Lỗi</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => router.push('/admin')}
              className="px-6 py-2 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-semibold rounded-lg hover:shadow-lg transition-all"
            >
              Quay lại trang Admin
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => router.push('/admin')}
            className="text-[#D4AF37] hover:text-[#C9A961] font-semibold mb-4 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Quay lại
          </button>
          <h1 className="text-3xl font-bold text-[#1a1a1a]">Chỉnh sửa Bất động sản</h1>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
              <p className="font-semibold">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Tiêu đề <span className="text-red-500">*</span>
                </label>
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
                <label className="block text-sm font-semibold mb-2">
                  Giá (VNĐ) <span className="text-red-500">*</span>
                </label>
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
                <label className="block text-sm font-semibold mb-2">
                  Diện tích (m²) <span className="text-red-500">*</span>
                </label>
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
                <label className="block text-sm font-semibold mb-2">
                  Trạng thái <span className="text-red-500">*</span>
                </label>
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
              <label className="block text-sm font-semibold mb-2">
                Mô tả ngắn <span className="text-red-500">*</span>
              </label>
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
              {formData.images && imageFiles.length === 0 && (() => {
                // Xử lý cả mảng và chuỗi để đếm số lượng ảnh
                const imageCount = Array.isArray(formData.images)
                  ? formData.images.filter(Boolean).length
                  : (typeof formData.images === 'string' 
                      ? formData.images.split(',').filter(url => url.trim()).length 
                      : 0);
                return imageCount > 0 ? (
                  <p className="text-xs text-gray-500 mt-2">
                    Ảnh hiện tại: {imageCount} URL
                  </p>
                ) : null;
              })()}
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
              {formData.video_url && !videoFile && (
                <p className="text-xs text-gray-500 mt-2">
                  Video hiện tại: {formData.video_url}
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
                disabled={submitting}
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={submitting || uploading}
                className="px-8 py-3 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'Đang upload file...' : submitting ? 'Đang cập nhật...' : 'Cập nhật'}
              </button>
              <button
                type="button"
                onClick={() => router.push('/admin')}
                disabled={submitting}
                className="px-8 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

