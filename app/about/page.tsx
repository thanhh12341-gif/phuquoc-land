'use client';

import { useState, useEffect } from 'react';
import NavbarLuxury from '@/components/NavbarLuxury';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

export default function AboutPage() {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchContent() {
      try {
        const { data, error } = await supabase
          .from('site_config')
          .select('value')
          .eq('key_name', 'about_us_content')
          .single();

        if (error && error.code !== 'PGRST116') throw error;
        setContent(data?.value || '');
      } catch (error) {
        console.error('Error fetching content:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchContent();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <NavbarLuxury />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 bg-gradient-to-br from-[#1a1a1a] via-[#2d2d2d] to-[#1a1a1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Về <span className="bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">Chúng Tôi</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Chuyên tư vấn và môi giới bất động sản cao cấp tại Phú Quốc
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            {loading ? (
              <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 border border-gray-100 mb-8 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#D4AF37] mb-4"></div>
                <p className="text-gray-600">Đang tải nội dung...</p>
              </div>
            ) : content ? (
              <div
                className="bg-white rounded-2xl shadow-lg p-8 md:p-12 border border-gray-100 mb-8"
                dangerouslySetInnerHTML={{ __html: content }}
              />
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 border border-gray-100 mb-8">
                <h2 className="text-3xl font-bold text-[#1a1a1a] mb-6">Giới thiệu</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Đinh Hoàng Anh - Bất động sản Phú Quốc là công ty chuyên tư vấn và môi giới bất động sản cao cấp tại đảo ngọc Phú Quốc.
                </p>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Chúng tôi hiểu rằng việc mua bán đất đai là một quyết định quan trọng, đòi hỏi sự am hiểu sâu sắc về thị trường, pháp lý và tiềm năng phát triển.
                </p>
              </div>
            )}

            <div className="bg-gradient-to-r from-[#D4AF37] to-[#C9A961] rounded-2xl shadow-lg p-8 md:p-12 text-white text-center">
              <h2 className="text-3xl font-bold mb-4">Bạn có câu hỏi?</h2>
              <p className="text-lg mb-6 opacity-90">
                Hãy liên hệ với chúng tôi để được tư vấn miễn phí
              </p>
              <Link
                href="/contact"
                className="inline-block px-8 py-3 bg-white text-[#1a1a1a] font-bold rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300"
              >
                Liên hệ ngay
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
