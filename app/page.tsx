'use client';

import { useState, useEffect, Suspense } from 'react';
import NavbarLuxury from '@/components/NavbarLuxury';
import HeroLuxury from '@/components/HeroLuxury';
import SearchBar3D from '@/components/SearchBar3D';
import HorizontalSlider from '@/components/HorizontalSlider';
import PropertyCardLuxury from '@/components/PropertyCardLuxury';
import Pagination from '@/components/Pagination';
import { supabase } from '@/lib/supabaseClient';
import { useSearchParams } from 'next/navigation';
import { searchProperties } from '@/actions/search';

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

// Helper function to validate ID (UUID or valid number > 0)
function isValidPropertyId(id: any): boolean {
  if (!id) return false;
  
  // Check if it's a valid UUID (format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (typeof id === 'string' && uuidRegex.test(id)) {
    return true;
  }
  
  // Check if it's a valid number > 0
  const numId = Number(id);
  if (!isNaN(numId) && Number.isInteger(numId) && numId > 0) {
    return true;
  }
  
  return false;
}

function HomeContent() {
  const searchParams = useSearchParams();
  const [currentPage, setCurrentPage] = useState(1);
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hotProperties, setHotProperties] = useState<Property[]>([]);
  const [newProperties, setNewProperties] = useState<Property[]>([]);
  const [hasSoldProperties, setHasSoldProperties] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hasSearchFilters, setHasSearchFilters] = useState(false);
  const itemsPerPage = 9;

  // Reset page when search params change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchParams]);

  // Map Supabase property to component format
  // Database column is location_district, map it to location for component
  const mapProperty = (property: any): Property | null => {
    // Validate ID before mapping
    if (!isValidPropertyId(property.id)) {
      console.warn('Property with invalid ID skipped:', property.id, property.title);
      return null;
    }
    
    // Keep ID as string if UUID, or number if integer
    const id = typeof property.id === 'string' ? property.id : Number(property.id);
    
    // Process images array - ensure it's always an array or null
    let imagesArray: string[] | null = null;
    if (property.images) {
      if (Array.isArray(property.images)) {
        // Already an array, filter out empty values
        imagesArray = property.images.filter((img: any) => img && typeof img === 'string' && img.trim());
      } else if (typeof property.images === 'string') {
        // String format, split by comma
        imagesArray = property.images.split(',').map((url: string) => url.trim()).filter(Boolean);
      }
    }
    
    return {
      id: id,
      title: property.title || '',
      // Database column is location_district, use it directly
      location: property.location_district || '',
      location_district: property.location_district || null,
      images: imagesArray, // Array of image URLs
      price: Number(property.price) || 0,
      area: Number(property.area) || 0,
      description: property.description || '',
      isHot: property.is_hot || false,
      isNew: false,
      sale_status: property.sale_status || 'Available',
    };
  };

  // Fetch search results using Server Action
  useEffect(() => {
    async function fetchSearchResults() {
      try {
        setLoading(true);

        // Get search params
        const district = searchParams.get('district');
        const landType = searchParams.get('land_type');
        const status = searchParams.get('status');
        const minPrice = searchParams.get('min_price');
        const maxPrice = searchParams.get('max_price');

        // Check if there are any search filters
        const hasFilters = !!(district || landType || status || minPrice || maxPrice);
        setHasSearchFilters(hasFilters);

        // Use Server Action to search properties
        const result = await searchProperties({
          district,
          land_type: landType,
          status,
          min_price: minPrice,
          max_price: maxPrice,
          page: currentPage,
          itemsPerPage,
        });

        // Map properties to component format and filter out invalid ones
        const mappedProperties = result.properties
          .map(mapProperty)
          .filter((p): p is Property => p !== null); // Filter out null values
        setAllProperties(mappedProperties);
        setTotalCount(result.totalCount);

        // Only fetch hot and new properties if NOT searching (to improve performance)
        if (!hasFilters) {
          // Fetch hot properties (4 properties with is_hot = true)
          const { data: hotData, error: hotError } = await supabase
            .from('properties')
            .select('*')
            .eq('is_hot', true)
            .limit(4);

          if (hotError) {
            console.error('Error fetching hot properties:', {
              message: hotError.message,
              details: hotError.details,
              hint: hotError.hint,
              code: hotError.code,
            });
            // Don't throw, just log and continue with empty array
            setHotProperties([]);
          } else {
            // Set hot properties and filter out invalid ones
            const mappedHot = (hotData || [])
              .map(mapProperty)
              .filter((p): p is Property => p !== null); // Filter out null values
            setHotProperties(mappedHot);
          }

          // Fetch new properties (6 properties with latest created_at)
          const { data: newData, error: newError } = await supabase
            .from('properties')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(6);

          if (newError) {
            console.error('Error fetching new properties:', {
              message: newError.message,
              details: newError.details,
              hint: newError.hint,
              code: newError.code,
            });
            // Don't throw, just log and continue with empty array
            setNewProperties([]);
          } else {
            // Set new properties and filter out invalid ones
            const mappedNew = (newData || [])
              .map(mapProperty)
              .filter((p): p is Property => p !== null); // Filter out null values
            setNewProperties(mappedNew);
          }
        } else {
          // Clear hot and new properties when searching
          setHotProperties([]);
          setNewProperties([]);
        }

        // Check if there are any sold properties
        const { data: soldData, error: soldError } = await supabase
          .from('properties')
          .select('id')
          .eq('sale_status', 'Sold')
          .limit(1);

        if (soldError) {
          console.error('Error checking sold properties:', {
            message: soldError.message,
            details: soldError.details,
            code: soldError.code,
          });
          setHasSoldProperties(false);
        } else {
          setHasSoldProperties(soldData && soldData.length > 0);
        }
      } catch (error: any) {
        // Improved error handling to avoid empty error objects
        const errorMessage = error?.message || error?.toString() || 'Unknown error occurred';
        const errorDetails = error?.details || error?.hint || '';
        const errorCode = error?.code || '';
        
        console.error('Error fetching properties:', {
          message: errorMessage,
          details: errorDetails,
          code: errorCode,
          fullError: error
        });
        
        // Fallback to empty arrays on error
        setAllProperties([]);
        setTotalCount(0);
        setHotProperties([]);
        setNewProperties([]);
        setHasSoldProperties(false);
        setHasSearchFilters(false);
      } finally {
        setLoading(false);
      }
    }

    fetchSearchResults();
  }, [searchParams, currentPage]);

  // Calculate total pages from total count
  const totalPages = Math.ceil(totalCount / itemsPerPage);
  const currentProperties = allProperties;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to results section with navbar offset
    setTimeout(() => {
      const element = document.getElementById('results');
      if (element) {
        // Calculate offset to account for fixed navbar (80px height + 40px extra margin for safety)
        const navbarHeight = 120;
        const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - navbarHeight;
        
        // Use window.scrollTo for more precise control
        window.scrollTo({
          top: Math.max(0, offsetPosition), // Ensure not negative
          behavior: 'smooth'
        });
      }
    }, 600);
  };

  // Scroll to results when search params change (after initial load)
  useEffect(() => {
    if (hasSearchFilters && !loading) {
      // Wait for DOM to update with retry logic
      const scrollToResults = (attempt = 0) => {
        const maxAttempts = 10;
        if (attempt >= maxAttempts) return;
        
        setTimeout(() => {
          const element = document.getElementById('results');
          if (element) {
            // Calculate offset to account for fixed navbar (80px height + 60px extra margin for safety)
            const navbarHeight = 140;
            const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
            const offsetPosition = elementPosition - navbarHeight;
            
            // Use window.scrollTo for more precise control
            window.scrollTo({
              top: Math.max(0, offsetPosition), // Ensure not negative
              behavior: 'smooth'
            });
          } else {
            // Retry if element not found
            scrollToResults(attempt + 1);
          }
        }, attempt === 0 ? 900 : 350);
      };
      
      scrollToResults();
    }
  }, [hasSearchFilters, loading]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#F0F8FF' }}>
        <NavbarLuxury />
        <HeroLuxury />
        <SearchBar3D />
        <div className="flex items-center justify-center py-40">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#D4AF37] mb-4"></div>
            <p className="text-xl text-gray-600">Đang tải dữ liệu...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#F0F8FF' }}>
      {/* Navbar */}
      <NavbarLuxury />

      {/* Main Content Wrapper - Add padding-top to account for fixed navbar (80px) + spacing (20px) = 100px */}
      <div className="flex-1" style={{ paddingTop: '100px' }}>
        {/* Hero Section - Hidden when searching */}
        {!hasSearchFilters && <HeroLuxury />}

        {/* Search Bar 3D */}
        <div className={`flex-shrink-0 ${hasSearchFilters ? 'pt-12 pb-6' : ''}`}>
          <SearchBar3D />
        </div>

      {/* Hot Properties Section with Slider - Hidden when searching */}
      {!hasSearchFilters && (
        <section id="properties" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section Header */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-3 mb-4">
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#D4AF37]"></div>
                <span className="text-sm font-semibold text-[#D4AF37] uppercase tracking-wider">
                  Nổi bật
                </span>
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#D4AF37]"></div>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-[#1a1a1a] mb-4">
                Đất Nền <span className="bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">Hot</span>
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Những lô đất được quan tâm nhiều nhất hiện tại
              </p>
            </div>

            {/* Horizontal Slider */}
            {hotProperties.length > 0 ? (
              <HorizontalSlider properties={hotProperties} sliderId="hot-properties" />
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p>Chưa có dữ liệu đất nền Hot</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* New Properties Section with Slider - Hidden when searching */}
      {!hasSearchFilters && (
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section Header */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-3 mb-4">
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#D4AF37]"></div>
                <span className="text-sm font-semibold text-[#D4AF37] uppercase tracking-wider">
                  Mới nhất
                </span>
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#D4AF37]"></div>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-[#1a1a1a] mb-4">
                Đất Nền <span className="bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">Mới Nhất</span>
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Những lô đất mới được đăng bán gần đây
              </p>
            </div>

            {/* Horizontal Slider */}
            {newProperties.length > 0 ? (
              <HorizontalSlider properties={newProperties} sliderId="new-properties" />
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p>Chưa có dữ liệu đất nền mới nhất</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Search Results Section with Pagination */}
      {/* Add extra padding-top when searching to avoid navbar overlap (navbar h-20 = 80px, use pt-56 = 224px for maximum safety) */}
      <section 
        id="results" 
        className={`flex-1 bg-white ${hasSearchFilters ? 'pt-56 pb-20' : 'py-20'}`}
        style={hasSearchFilters ? { scrollMarginTop: '220px' } : {}}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className={`text-center ${hasSearchFilters ? 'mb-10' : 'mb-12'}`}>
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#D4AF37]"></div>
              <span className="text-sm font-semibold text-[#D4AF37] uppercase tracking-wider">
                {hasSearchFilters ? 'Kết quả tìm kiếm' : 'Khám phá'}
              </span>
              <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#D4AF37]"></div>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-[#1a1a1a] mb-4">
              {hasSearchFilters ? (
                <>
                  Kết Quả <span className="bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">Tìm Kiếm</span>
                </>
              ) : (
                <>
                  Khám Phá Toàn Bộ <span className="bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">Bất Động Sản</span>
                </>
              )}
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {hasSearchFilters
                ? `Tìm thấy ${totalCount} kết quả phù hợp với tiêu chí của bạn`
                : `Khám phá toàn bộ ${totalCount} lô đất tại Phú Quốc với phân trang tiện lợi`}
            </p>
          </div>

          {/* Properties Grid - 3 columns */}
          {currentProperties.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentProperties.map((property, index) => (
                  <PropertyCardLuxury 
                    key={`${property.id}-${index}`} 
                    property={property} 
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
                <svg
                  className="w-10 h-10 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-[#1a1a1a] mb-2">
                Không tìm thấy kết quả
              </h3>
              <p className="text-gray-600 mb-6">
                {hasSearchFilters
                  ? 'Không có bất động sản nào phù hợp với tiêu chí tìm kiếm của bạn. Vui lòng thử lại với các tiêu chí khác.'
                  : 'Chưa có dữ liệu bất động sản'}
              </p>
              {hasSearchFilters && (
                <button
                  onClick={() => {
                    window.location.href = '/';
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-semibold rounded-lg hover:shadow-lg transition-all"
                >
                  Xem tất cả bất động sản
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Sold Properties Banner - Hidden when searching */}
      {hasSoldProperties && !hasSearchFilters && (
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a1a1a] via-[#2d2d2d] to-[#1a1a1a] p-8 md:p-12 border-2 border-[#D4AF37]/20">
              {/* Decorative Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23D4AF37' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                  }}
                ></div>
              </div>

              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex-1 text-center md:text-left">
                  <div className="inline-flex items-center gap-2 mb-4">
                    <svg
                      className="w-6 h-6 text-[#D4AF37]"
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
                    <span className="text-sm font-semibold text-[#D4AF37] uppercase tracking-wider">
                      Uy Tín
                    </span>
                  </div>
                  <h3 className="text-3xl md:text-4xl font-bold text-white mb-3">
                    Xem các lô đất{' '}
                    <span className="bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">
                      Đã Giao Dịch Thành Công
                    </span>
                  </h3>
                  <p className="text-gray-300 text-lg">
                    Khám phá những giao dịch thành công của chúng tôi tại Phú Quốc
                  </p>
                </div>
                <a
                  href="/sold"
                  className="px-8 py-4 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] hover:from-[#C9A961] hover:to-[#B8860B] text-white font-bold text-lg rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 whitespace-nowrap"
                >
                  Xem ngay →
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-[#1a1a1a] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            <div className="md:col-span-2">
              <h3 className="text-3xl font-bold mb-4 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">
                Đinh Hoàng Anh
              </h3>
              <p className="text-gray-400 leading-relaxed max-w-md">
                Chuyên tư vấn và môi giới bất động sản cao cấp tại Phú Quốc. 
                Chúng tôi cam kết mang đến những cơ hội đầu tư tốt nhất cho khách hàng.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4 text-[#D4AF37]">Liên kết nhanh</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <a href="#home" className="hover:text-[#D4AF37] transition-colors">
                    Trang chủ
                  </a>
                </li>
                <li>
                  <a href="#properties" className="hover:text-[#D4AF37] transition-colors">
                    Bất động sản
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-[#D4AF37] transition-colors">
                    Về chúng tôi
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-[#D4AF37] transition-colors">
                    Liên hệ
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4 text-[#D4AF37]">Liên hệ</h4>
              <ul className="space-y-3 text-gray-400">
                <li className="flex items-center gap-2">
                  <span>📞</span>
                  <a href="tel:0923669966" className="hover:text-[#D4AF37] transition-colors">
                    Hotline: 0923 669 966
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <span>📧</span>
                  <span>dinhhoanganh.phuquoc@gmail.com</span>
                </li>
                <li className="flex items-center gap-2">
                  <span>📍</span>
                  <span>Phú Quốc, Kiên Giang</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-gray-800 text-center text-gray-500">
            <p>&copy; 2024 Đinh Hoàng Anh - Bất động sản Phú Quốc. Tất cả quyền được bảo lưu.</p>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="min-h-screen" style={{ backgroundColor: '#F0F8FF' }}>
        <NavbarLuxury />
        <HeroLuxury />
        <SearchBar3D />
        <div className="flex items-center justify-center py-40">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#D4AF37] mb-4"></div>
            <p className="text-xl text-gray-600">Đang tải...</p>
          </div>
        </div>
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}
