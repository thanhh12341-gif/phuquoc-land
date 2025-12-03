'use client';

import { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { formatPrice, convertToYouTubeEmbed } from '@/lib/utils';

interface Property {
  id: number | string;
  title: string;
  location: string;
  price: number;
  area: number;
  description: string;
  fullDescription: string;
  images?: string[] | null; // Array of image URLs
  videoUrl: string;
  mapUrl: string | null; // Can be null
  sale_status?: 'Available' | 'Sold' | 'Reserved';
  is_hot?: boolean;
}

// Helper function to convert Google Maps share link to embed link
function convertToGoogleMapsEmbed(url: string | null): string | null {
  if (!url || !url.trim()) return null;
  
  // If already an embed link, return as is
  if (url.includes('/embed')) {
    return url;
  }
  
  // Try to extract place ID or coordinates from share link
  // Format: https://www.google.com/maps/place/... or https://maps.google.com/?q=...
  try {
    const urlObj = new URL(url);
    
    // Check if it's a place link - try to convert to embed format
    if (url.includes('/place/')) {
      // For place links, try to extract the place name/ID and convert
      // Google Maps embed format: https://www.google.com/maps/embed?pb=...
      // For share links, we can try to use the place parameter
      const placeMatch = url.match(/\/place\/([^/]+)/);
      if (placeMatch) {
        const placeId = decodeURIComponent(placeMatch[1]);
        // Try to use the share link's place parameter in embed format
        // Note: This is a simplified conversion - full conversion may require API key
        // For now, return the original URL as it might work in some cases
        return url;
      }
    }
    
    // Check if it has q parameter (coordinates or address)
    const qParam = urlObj.searchParams.get('q');
    if (qParam) {
      // For query-based links, we can try to embed them
      // But without API key, we'll return original
      return url;
    }
    
    // If can't convert, return original (might work as iframe src for some Google Maps links)
    return url;
  } catch (error) {
    // If URL parsing fails, return original
    return url;
  }
}

interface PropertyDetailContentProps {
  property: Property;
}

export default function PropertyDetailContent({
  property,
}: PropertyDetailContentProps) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitMessage(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          property_id: property.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Có lỗi xảy ra khi gửi yêu cầu');
      }

      // Success - reset form and show success message
      setFormData({ name: '', phone: '' });
      setSubmitMessage({
        type: 'success',
        text: result.message || 'Cảm ơn quý khách, chúng tôi sẽ liên lạc lại sớm!',
      });

      // Clear success message after 5 seconds
      setTimeout(() => {
        setSubmitMessage(null);
      }, 5000);
    } catch (error: any) {
      console.error('Error submitting contact form:', error);
      setSubmitMessage({
        type: 'error',
        text: error.message || 'Có lỗi xảy ra khi gửi yêu cầu. Vui lòng thử lại sau.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Image Slider */}
          <div className="rounded-2xl overflow-hidden shadow-xl">
            {property.images && property.images.length > 0 ? (
              <Swiper
                modules={[Navigation, Pagination]}
                navigation
                pagination={{ clickable: true }}
                className="h-[500px]"
              >
                {property.images.map((imageUrl, index) => {
                  // Decode URL if it's double-encoded
                  let decodedUrl = imageUrl;
                  try {
                    // Try to decode once (in case it's already encoded)
                    decodedUrl = decodeURIComponent(imageUrl);
                    // If decoding succeeds and result is different, use decoded version
                    if (decodedUrl !== imageUrl) {
                      // Check if it needs another decode
                      const doubleDecoded = decodeURIComponent(decodedUrl);
                      if (doubleDecoded !== decodedUrl && !doubleDecoded.includes('%')) {
                        decodedUrl = doubleDecoded;
                      }
                    }
                  } catch (e) {
                    // If decode fails, use original URL
                    decodedUrl = imageUrl;
                  }
                  
                  return (
                    <SwiperSlide key={index}>
                      <div className="w-full h-full relative">
                        <img
                          src={decodedUrl}
                          alt={`${property.title} - Hình ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            // Fallback to placeholder on error
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const parent = target.parentElement;
                            if (parent) {
                              parent.innerHTML = `
                                <div class="w-full h-full bg-gradient-to-br from-[#1a1a1a] via-[#2d2d2d] to-[#1a1a1a] flex items-center justify-center">
                                  <div class="text-white text-center">
                                    <svg class="w-32 h-32 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <p class="text-lg">Không thể tải hình ảnh</p>
                                  </div>
                                </div>
                              `;
                            }
                          }}
                        />
                      </div>
                    </SwiperSlide>
                  );
                })}
              </Swiper>
            ) : (
              <div className="w-full h-[500px] bg-gradient-to-br from-[#1a1a1a] via-[#2d2d2d] to-[#1a1a1a] flex items-center justify-center">
                <div className="text-white text-center">
                  <svg
                    className="w-32 h-32 mx-auto mb-4 opacity-50"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <p className="text-lg">Chưa có hình ảnh</p>
                </div>
              </div>
            )}
          </div>

          {/* Property Info */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <h1 className="text-4xl font-bold text-[#1a1a1a] flex-1">{property.title}</h1>
              {(property.sale_status === 'Sold' || property.sale_status === 'Reserved') && (
                <span className="px-4 py-2 bg-gradient-to-r from-red-800 to-gray-800 text-white text-xs font-bold rounded-full shadow-lg uppercase tracking-wide ml-4">
                  ĐÃ BÁN
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center text-gray-600">
                <svg
                  className="w-5 h-5 mr-2 text-[#D4AF37]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span className="font-semibold">{property.location}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <svg
                  className="w-5 h-5 mr-2 text-[#D4AF37]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                  />
                </svg>
                <span className="font-semibold">{property.area} m²</span>
              </div>
            </div>

            {/* Price */}
            <div className="py-6 border-t border-b border-gray-200 mb-6">
              <p className="text-sm text-gray-500 uppercase tracking-wide mb-2">Giá bán</p>
              <p className="text-4xl font-bold bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">
                {formatPrice(property.price)}
              </p>
            </div>

            {/* Full Description */}
            <div>
              <h2 className="text-2xl font-bold text-[#1a1a1a] mb-4">Mô tả chi tiết</h2>
              <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                {property.fullDescription || property.description}
              </div>
            </div>
          </div>

          {/* Video Section */}
          {property.videoUrl && (
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <h2 className="text-2xl font-bold text-[#1a1a1a] mb-4">Video giới thiệu</h2>
              <div className="aspect-video rounded-xl overflow-hidden bg-gray-100">
                <iframe
                  src={convertToYouTubeEmbed(property.videoUrl)}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Video giới thiệu bất động sản"
                ></iframe>
              </div>
            </div>
          )}

          {/* Map Section */}
          {property.mapUrl && (() => {
            const embedUrl = convertToGoogleMapsEmbed(property.mapUrl);
            return embedUrl ? (
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                <h2 className="text-2xl font-bold text-[#1a1a1a] mb-4">Vị trí trên bản đồ</h2>
                <div className="aspect-video rounded-xl overflow-hidden bg-gray-100">
                  <iframe
                    src={embedUrl}
                    className="w-full h-full"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                    title="Vị trí bất động sản trên Google Maps"
                  ></iframe>
                </div>
              </div>
            ) : null;
          })()}
        </div>

        {/* Sticky Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h3 className="text-xl font-bold text-[#1a1a1a] mb-6">Liên hệ ngay</h3>

            <div className="space-y-4">
              <a
                href="tel:0923669966"
                className="w-full flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-bold rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                <span>Gọi ngay: 0923 669 966</span>
              </a>

              <a
                href="https://zalo.me/0923669966"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-3 py-4 bg-[#0068FF] text-white font-bold rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
                <span>Liên hệ Zalo</span>
              </a>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-2">Hoặc để lại thông tin:</p>
              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Success/Error Message */}
                {submitMessage && (
                  <div
                    className={`p-3 rounded-lg text-sm font-medium ${
                      submitMessage.type === 'success'
                        ? 'bg-green-50 text-green-800 border border-green-200'
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}
                  >
                    {submitMessage.text}
                  </div>
                )}

                <input
                  type="text"
                  placeholder="Họ tên *"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none"
                  disabled={submitting}
                />
                <input
                  type="tel"
                  placeholder="Số điện thoại *"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none"
                  disabled={submitting}
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-gradient-to-r from-[#1a1a1a] to-[#2d2d2d] text-white font-semibold rounded-xl hover:from-[#D4AF37] hover:to-[#C9A961] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Đang gửi...' : 'Gửi yêu cầu'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

