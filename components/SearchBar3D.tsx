'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

// Price range options mapping (defined outside component to avoid dependency issues)
const priceOptions = [
  { value: 'all', label: 'Tất cả giá', min: null, max: null },
  { value: 'under-5', label: 'Dưới 5 tỷ', min: 0, max: 5000000000 },
  { value: '5-10', label: '5 tỷ - 10 tỷ', min: 5000000000, max: 10000000000 },
  { value: '10-20', label: '10 tỷ - 20 tỷ', min: 10000000000, max: 20000000000 },
  { value: '20-30', label: '20 tỷ - 30 tỷ', min: 20000000000, max: 30000000000 },
  { value: 'over-30', label: 'Trên 30 tỷ', min: 30000000000, max: 999999999999 },
];

// Danh sách quận/huyện cố định (giống với trang admin)
const districts = ['An Thới', 'Gành Dầu', 'Dương Đông', 'Hàm Ninh', 'Cửa Cạn', 'Bãi Thơm', 'Cửa Dương', 'Thổ Châu'];

export default function SearchBar3D() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);
  
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [priceRange, setPriceRange] = useState('all'); // 'all' means "Tất cả giá"
  const [saleStatus, setSaleStatus] = useState('');

  // Load search params from URL on mount
  useEffect(() => {
    const district = searchParams.get('district');
    const landType = searchParams.get('land_type');
    const status = searchParams.get('status');
    const minPrice = searchParams.get('min_price');
    const maxPrice = searchParams.get('max_price');

    if (district) setLocation(district);
    if (landType) setPropertyType(landType);
    if (status) setSaleStatus(status);
    
    // Map price params to price range option
    if (minPrice && maxPrice) {
      const min = Number(minPrice);
      const max = Number(maxPrice);
      const matchedOption = priceOptions.find(
        opt => opt.min === min && opt.max === max
      );
      if (matchedOption) {
        setPriceRange(matchedOption.value);
      } else {
        setPriceRange('all'); // Default if no match
      }
    } else {
      setPriceRange('all'); // Default if no price params
    }
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Scroll to form position (below navbar) instead of top: 0
    // Navbar height is 80px (h-20), scroll to 80px + some padding
    window.scrollTo({
      top: 100, // 80px (Navbar) + 20px (padding)
      behavior: 'smooth'
    });
    
    // Alternative: Scroll to form element itself
    // if (formRef.current) {
    //   formRef.current.scrollIntoView({
    //     behavior: 'smooth',
    //     block: 'start'
    //   });
    // }
    
    // Build search params object
    const params = new URLSearchParams();
    
    if (location) {
      params.set('district', location);
    }
    if (propertyType) {
      params.set('land_type', propertyType);
    }
    if (saleStatus) {
      params.set('status', saleStatus);
    }
    
    // Handle price range - only add params if NOT "all"
    if (priceRange && priceRange !== 'all') {
      const selectedOption = priceOptions.find(opt => opt.value === priceRange);
      if (selectedOption && selectedOption.min !== null && selectedOption.max !== null) {
        params.set('min_price', selectedOption.min.toString());
        params.set('max_price', selectedOption.max.toString());
      }
    }
    // If priceRange is 'all', don't add price params at all
    
    // Navigate to home page with search params
    const url = params.toString() ? `/?${params.toString()}` : '/';
    router.push(url);
    
    // Scroll to results section after navigation
    // Use multiple retries to ensure element is rendered
    const scrollToResults = (attempt = 0) => {
      const maxAttempts = 8;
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
  };


  return (
    <div className="relative -mt-24 z-20 px-4 sm:px-6 lg:px-8" style={{ paddingTop: '80px' }}>
      <div className="max-w-6xl mx-auto">
        <div
          className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 border border-gray-100 transition-transform duration-300 hover:scale-[1.01]"
          style={{
            boxShadow: '0 25px 70px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(212, 175, 55, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
          }}
        >
          <form ref={formRef} onSubmit={handleSearch} className="space-y-6">
            {/* Location - Large Focus */}
            <div>
              <label htmlFor="location" className="block text-lg font-bold text-[#1a1a1a] mb-4">
                Chọn Khu Vực <span className="text-[#D4AF37]">*</span>
              </label>
              <select
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-6 py-5 text-lg border-3 border-gray-200 rounded-xl focus:ring-4 focus:ring-[#D4AF37]/20 focus:border-[#D4AF37] outline-none text-[#1a1a1a] bg-white font-semibold transition-all shadow-sm hover:shadow-md"
                style={{
                  borderWidth: '3px',
                }}
              >
                <option value="">-- Chọn khu vực bạn quan tâm --</option>
                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>

            {/* Property Type, Status and Price Range Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Property Type */}
              <div>
                <label htmlFor="propertyType" className="block text-sm font-semibold text-[#1a1a1a] mb-3">
                  Loại đất
                </label>
                <select
                  id="propertyType"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none text-[#1a1a1a] bg-white font-medium transition-all"
                >
                  <option value="">Tất cả loại đất</option>
                  <option value="dat-nen">Đất nền</option>
                  <option value="biet-thu">Biệt thự</option>
                  <option value="dat-ven-bien">Đất ven biển</option>
                  <option value="dat-mat-tien">Đất mặt tiền</option>
                  <option value="dat-du-an">Đất dự án</option>
                </select>
              </div>

              {/* Sale Status */}
              <div>
                <label htmlFor="saleStatus" className="block text-sm font-semibold text-[#1a1a1a] mb-3">
                  Trạng thái
                </label>
                <select
                  id="saleStatus"
                  value={saleStatus}
                  onChange={(e) => setSaleStatus(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none text-[#1a1a1a] bg-white font-medium transition-all"
                >
                  <option value="">Tất cả trạng thái</option>
                  <option value="Available">Có sẵn</option>
                  <option value="Sold">Đã bán</option>
                  <option value="Reserved">Đã đặt cọc</option>
                </select>
              </div>

              {/* Price Range Combobox */}
              <div>
                <label htmlFor="priceRange" className="block text-sm font-semibold text-[#1a1a1a] mb-3">
                  Khoảng giá
                </label>
                <select
                  id="priceRange"
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none text-[#1a1a1a] bg-white font-medium transition-all"
                >
                  {priceOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search Button - Prominent */}
            <div className="pt-4">
              <button
                type="submit"
                className="w-full px-10 py-5 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] hover:from-[#C9A961] hover:to-[#B8860B] text-white font-bold text-xl rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02] uppercase tracking-wide"
                style={{
                  boxShadow: '0 8px 25px rgba(212, 175, 55, 0.5)',
                }}
              >
                🔍 Tìm kiếm ngay
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
