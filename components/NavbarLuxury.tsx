'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function NavbarLuxury() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTop, setIsTop] = useState(true); // Default to true (at top of page)
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  // Ensure component is mounted before using client-side APIs
  useEffect(() => {
    setMounted(true);
  }, []);

  // Detect pages with white/light background
  // Use safe check to avoid hydration mismatch
  // On initial render (server), assume homepage (transparent navbar)
  // After mount, check actual pathname
  const isLightPage = mounted ? (
    pathname?.startsWith('/properties/') || 
    pathname === '/about' || 
    pathname === '/contact' ||
    pathname === '/sold'
  ) : false;

  // Always use dark text (black) for all navbar text
  // This ensures text is always visible regardless of scroll state
  const shouldUseDarkText = true;

  // Handle scroll effect - track if we're at the top of the page
  useEffect(() => {
    if (!mounted) return;

    const handleScroll = () => {
      // isTop = true when scrollY is less than a small threshold (e.g., 10px)
      // This allows for slight scroll without changing navbar style
      setIsTop(window.scrollY < 10);
    };

    // Check initial scroll position immediately
    // This ensures Navbar style is correct even if page loads with scroll position > 0
    if (typeof window !== 'undefined') {
      handleScroll();
    }

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mounted]);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isTop && !isLightPage
          ? 'bg-transparent shadow-none border-none'
          : 'bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-100'
      }`}
      style={{
        // Ensure Navbar is always visible - no opacity or transform hiding
        opacity: 1,
        transform: 'none',
        visibility: 'visible',
        display: 'block',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex-shrink-0 min-w-0">
            <a href="/" className="flex items-center">
              <h1
                className={`text-lg sm:text-xl md:text-2xl font-bold transition-colors whitespace-nowrap ${
                  shouldUseDarkText ? 'text-gray-800' : 'text-white'
                }`}
              >
                <span className="bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">
                  Đinh Hoàng Anh
                </span>
                <span className={`hidden sm:inline ${shouldUseDarkText ? 'text-gray-800' : 'text-white'}`}>
                  {' '}- Bất động sản Phú Quốc
                </span>
              </h1>
            </a>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center flex-1 justify-end ml-8">
            <div className="flex items-center space-x-6">
              <a
                href="/"
                className={`px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  shouldUseDarkText
                    ? 'text-gray-800 hover:text-[#D4AF37]'
                    : 'text-white/90 hover:text-[#D4AF37]'
                }`}
              >
                Trang chủ
              </a>
              <a
                href="/#properties"
                className={`px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  shouldUseDarkText
                    ? 'text-gray-800 hover:text-[#D4AF37]'
                    : 'text-white/90 hover:text-[#D4AF37]'
                }`}
              >
                Bất động sản
              </a>
              <a
                href="/about"
                className={`px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  shouldUseDarkText
                    ? 'text-gray-800 hover:text-[#D4AF37]'
                    : 'text-white/90 hover:text-[#D4AF37]'
                }`}
              >
                Về chúng tôi
              </a>
              <a
                href="/contact"
                className={`px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  shouldUseDarkText
                    ? 'text-gray-800 hover:text-[#D4AF37]'
                    : 'text-white/90 hover:text-[#D4AF37]'
                }`}
              >
                Liên hệ
              </a>
              <a
                href="tel:0923669966"
                className={`px-3 py-2 text-sm font-semibold transition-colors flex items-center gap-2 whitespace-nowrap ${
                  shouldUseDarkText
                    ? 'text-gray-800 hover:text-[#D4AF37]'
                    : 'text-white/90 hover:text-[#D4AF37]'
                }`}
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                <span className="hidden xl:inline">0923 669 966</span>
                <span className="xl:hidden">0923...</span>
              </a>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex-shrink-0 ml-4">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`inline-flex items-center justify-center p-2 rounded-md transition-colors ${
                shouldUseDarkText
                  ? 'text-gray-800 hover:bg-gray-100'
                  : 'text-white hover:bg-white/10'
              }`}
              aria-label="Toggle menu"
            >
              <svg
                className="h-6 w-6"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 24 24"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100">
          <div className="px-4 pt-2 pb-3 space-y-1">
            <a
              href="/"
              className="text-[#1a1a1a] hover:text-[#D4AF37] block px-3 py-2 text-base font-semibold rounded-md hover:bg-gray-50 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Trang chủ
            </a>
            <a
              href="/#properties"
              className="text-[#1a1a1a] hover:text-[#D4AF37] block px-3 py-2 text-base font-semibold rounded-md hover:bg-gray-50 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Bất động sản
            </a>
            <a
              href="/about"
              className="text-[#1a1a1a] hover:text-[#D4AF37] block px-3 py-2 text-base font-semibold rounded-md hover:bg-gray-50 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Về chúng tôi
            </a>
            <a
              href="/contact"
              className="text-[#1a1a1a] hover:text-[#D4AF37] block px-3 py-2 text-base font-semibold rounded-md hover:bg-gray-50 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Liên hệ
            </a>
            <a
              href="tel:0923669966"
              className="text-[#1a1a1a] hover:text-[#D4AF37] block px-3 py-2 text-base font-semibold flex items-center gap-2 rounded-md hover:bg-gray-50 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              <span>0923 669 966</span>
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
