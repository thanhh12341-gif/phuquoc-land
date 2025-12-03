'use client';

import { formatPriceShort } from '@/lib/utils';

interface Property {
  id: number | string; // Support both UUID (string) and integer IDs
  title: string;
  location: string;
  location_district?: string;
  images?: string[] | null; // Array of image URLs
  price: number;
  area: number;
  description: string;
  isHot?: boolean;
  isNew?: boolean;
  sale_status?: 'Available' | 'Sold' | 'Reserved';
}

interface PropertyCardLuxuryProps {
  property: Property;
}

export default function PropertyCardLuxury({ property }: PropertyCardLuxuryProps) {
  // Validate ID - check for UUID or valid number > 0
  const isValidId = (() => {
    if (!property.id) return false;
    
    // Check if it's a valid UUID
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (typeof property.id === 'string' && uuidRegex.test(property.id)) {
      return true;
    }
    
    // Check if it's a valid number > 0
    const numId = Number(property.id);
    if (!isNaN(numId) && Number.isInteger(numId) && numId > 0) {
      return true;
    }
    
    return false;
  })();
  
  const propertyId = isValidId ? property.id : null;

  return (
    <div className="group relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-[#D4AF37]/30 w-full max-w-sm hover:scale-[1.02]">
      {/* Badge */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 items-end">
        {(property.isHot || property.isNew) && (
          <div className="flex gap-2">
            {property.isHot && (
              <span className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white text-xs font-bold rounded-full shadow-lg uppercase tracking-wide">
                Hot
              </span>
            )}
            {property.isNew && (
              <span className="px-4 py-2 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white text-xs font-bold rounded-full shadow-lg uppercase tracking-wide">
                Mới
              </span>
            )}
          </div>
        )}
        {(property.sale_status === 'Sold' || property.sale_status === 'Reserved') && (
          <span className="px-4 py-2 bg-gradient-to-r from-red-800 to-gray-800 text-white text-xs font-bold rounded-full shadow-lg uppercase tracking-wide">
            ĐÃ BÁN
          </span>
        )}
      </div>

      {/* Image - Use first image from array or show placeholder */}
      <div className="relative h-64 bg-gradient-to-br from-[#1a1a1a] via-[#2d2d2d] to-[#1a1a1a] overflow-hidden">
        {property.images && property.images.length > 0 && property.images[0] ? (() => {
          // Get first image URL and decode if needed
          let imageUrl = property.images[0];
          try {
            // Try to decode once (in case it's already encoded)
            const decoded = decodeURIComponent(imageUrl);
            if (decoded !== imageUrl) {
              // Check if it needs another decode
              const doubleDecoded = decodeURIComponent(decoded);
              if (doubleDecoded !== decoded && !doubleDecoded.includes('%')) {
                imageUrl = doubleDecoded;
              } else {
                imageUrl = decoded;
              }
            }
          } catch (e) {
            // If decode fails, use original URL
          }
          
          return (
            <>
              <img
                src={imageUrl}
                alt={property.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                onError={(e) => {
                  // Fallback to placeholder on error
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    const placeholder = parent.querySelector('.image-placeholder');
                    if (placeholder) {
                      (placeholder as HTMLElement).style.display = 'flex';
                    }
                  }
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute inset-0 image-placeholder hidden items-center justify-center">
                <div className="text-center text-white/50">
                  <svg
                    className="w-20 h-20 mx-auto mb-3 group-hover:scale-110 transition-transform duration-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                    />
                  </svg>
                  <p className="text-sm font-light">Hình ảnh</p>
                </div>
              </div>
            </>
          );
        })() : (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white/50">
                <svg
                  className="w-20 h-20 mx-auto mb-3 group-hover:scale-110 transition-transform duration-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
                <p className="text-sm font-light">Hình ảnh</p>
              </div>
            </div>
          </>
        )}
        {/* Overlay gradient on hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#D4AF37]/0 to-[#D4AF37]/0 group-hover:from-[#D4AF37]/10 group-hover:to-transparent transition-all duration-300"></div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Title */}
        <h3 className="text-xl font-bold text-[#1a1a1a] mb-3 line-clamp-2 group-hover:text-[#D4AF37] transition-colors">
          {property.title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
          {property.description}
        </p>

        {/* Details */}
        <div className="space-y-3 mb-5 pb-5 border-b border-gray-100">
          <div className="flex items-center text-sm text-gray-700">
            <svg
              className="w-5 h-5 mr-3 text-[#D4AF37] flex-shrink-0"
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
            <span className="font-medium">{property.location}</span>
          </div>
          <div className="flex items-center text-sm text-gray-700">
            <svg
              className="w-5 h-5 mr-3 text-[#D4AF37] flex-shrink-0"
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
            <span className="font-medium">{property.area} m²</span>
          </div>
        </div>

        {/* Price */}
        <div className="flex items-baseline justify-between mb-4">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Giá bán</p>
            <p className="text-2xl font-bold text-[#1a1a1a]">
              {formatPriceShort(property.price)}
            </p>
          </div>
        </div>

        {/* Button - Only show error if ID is needed for navigation */}
        {isValidId ? (
          <a
            href={`/properties/${propertyId}`}
            className="block w-full py-3 bg-gradient-to-r from-[#1a1a1a] to-[#2d2d2d] hover:from-[#D4AF37] hover:to-[#C9A961] text-white font-semibold rounded-xl transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-[1.02] text-center"
          >
            Xem chi tiết
          </a>
        ) : (
          <button
            disabled
            className="block w-full py-3 bg-gray-300 text-gray-600 font-semibold rounded-xl text-center cursor-not-allowed opacity-60"
            title="Không thể xem chi tiết do ID không hợp lệ"
          >
            Xem chi tiết
          </button>
        )}
      </div>
    </div>
  );
}

