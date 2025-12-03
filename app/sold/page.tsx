'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import NavbarLuxury from '@/components/NavbarLuxury';
import PropertyCardLuxury from '@/components/PropertyCardLuxury';
import Pagination from '@/components/Pagination';
import { supabase } from '@/lib/supabaseClient';

interface Property {
  id: number;
  title: string;
  location: string;
  price: number;
  area: number;
  description: string;
  isHot?: boolean;
  isNew?: boolean;
  sale_status?: 'Available' | 'Sold' | 'Reserved';
}

export default function SoldPropertiesPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [soldProperties, setSoldProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 9;

  useEffect(() => {
    async function fetchSoldProperties() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .eq('sale_status', 'Sold')
          .order('created_at', { ascending: false });

        if (error) throw error;

        const mappedProperties = (data || []).map((property: any) => ({
          id: property.id,
          title: property.title || '',
          location: property.location || '',
          price: property.price || 0,
          area: property.area || 0,
          description: property.description || '',
          isHot: property.is_hot || false,
          isNew: false,
          sale_status: property.sale_status || 'Sold',
        }));

        setSoldProperties(mappedProperties);
      } catch (error) {
        console.error('Error fetching sold properties:', error);
        setSoldProperties([]);
      } finally {
        setLoading(false);
      }
    }

    fetchSoldProperties();
  }, []);

  // Pagination logic
  const totalPages = Math.ceil(soldProperties.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProperties = soldProperties.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white">
      <NavbarLuxury />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 bg-gradient-to-br from-[#1a1a1a] via-[#2d2d2d] to-[#1a1a1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <svg
              className="w-8 h-8 text-[#D4AF37]"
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
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Lô Đất{' '}
            <span className="bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">
              Đã Giao Dịch Thành Công
            </span>
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Khám phá những giao dịch thành công của chúng tôi tại Phú Quốc
          </p>
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="bg-gray-50 py-4 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-[#D4AF37] transition-colors">
              Trang chủ
            </Link>
            <span>/</span>
            <span className="text-[#1a1a1a] font-semibold">Đã Giao Dịch</span>
          </div>
        </div>
      </div>

      {/* Properties Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex items-center justify-center py-40">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#D4AF37] mb-4"></div>
                <p className="text-xl text-gray-600">Đang tải dữ liệu...</p>
              </div>
            </div>
          ) : currentProperties.length > 0 ? (
            <>
              <div className="mb-8 text-center">
                <p className="text-gray-600">
                  Hiển thị {startIndex + 1}-{Math.min(endIndex, soldProperties.length)} trong tổng số{' '}
                  {soldProperties.length} lô đất đã giao dịch thành công
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {currentProperties.map((property, index) => (
                  <div
                    key={property.id}
                    className="animate-fade-in-up"
                    style={{
                      animationDelay: `${index * 0.1}s`,
                      animationFillMode: 'both',
                    }}
                  >
                    <PropertyCardLuxury property={property} />
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-12">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <svg
                className="w-24 h-24 mx-auto text-gray-300 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h3 className="text-2xl font-bold text-gray-700 mb-2">Chưa có lô đất đã giao dịch</h3>
              <p className="text-gray-500 mb-6">
                Các lô đất đã giao dịch thành công sẽ được hiển thị tại đây
              </p>
              <Link
                href="/"
                className="inline-block px-6 py-3 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-semibold rounded-lg hover:shadow-lg transition-all"
              >
                Về trang chủ
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}



