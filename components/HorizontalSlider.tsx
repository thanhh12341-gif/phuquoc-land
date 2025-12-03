'use client';

import { useId } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, EffectCoverflow } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-coverflow';
import PropertyCardLuxury from './PropertyCardLuxury';

interface Property {
  id: number | string; // Support both UUID (string) and integer IDs
  title: string;
  location: string;
  price: number;
  area: number;
  description: string;
  isHot?: boolean;
  isNew?: boolean;
  sale_status?: 'Available' | 'Sold' | 'Reserved';
}

interface HorizontalSliderProps {
  properties: Property[];
  sliderId?: string; // Optional unique ID for the slider
}

export default function HorizontalSlider({ properties, sliderId }: HorizontalSliderProps) {
  // Generate unique ID for this slider instance
  const uniqueId = useId().replace(/:/g, '-');
  const id = sliderId || `slider-${uniqueId}`;
  
  const prevButtonClass = `swiper-button-prev-${id}`;
  const nextButtonClass = `swiper-button-next-${id}`;
  const paginationClass = `swiper-pagination-${id}`;

  return (
    <div className="relative py-8">
      <Swiper
        modules={[Navigation, Pagination, EffectCoverflow]}
        effect="coverflow"
        grabCursor={true}
        centeredSlides={true}
        slidesPerView="auto"
        coverflowEffect={{
          rotate: 20,
          stretch: 0,
          depth: 200,
          modifier: 1,
          slideShadows: true,
        }}
        navigation={{
          nextEl: `.${nextButtonClass}`,
          prevEl: `.${prevButtonClass}`,
        }}
        pagination={{
          clickable: true,
          el: `.${paginationClass}`,
          bulletClass: 'swiper-pagination-bullet-custom',
          bulletActiveClass: 'swiper-pagination-bullet-active-custom',
        }}
        breakpoints={{
          640: {
            slidesPerView: 1.5,
            spaceBetween: 20,
            coverflowEffect: {
              rotate: 15,
              depth: 150,
            },
          },
          768: {
            slidesPerView: 2,
            spaceBetween: 24,
            coverflowEffect: {
              rotate: 15,
              depth: 200,
            },
          },
          1024: {
            slidesPerView: 2.5,
            spaceBetween: 32,
            coverflowEffect: {
              rotate: 20,
              depth: 250,
            },
          },
        }}
        spaceBetween={32}
        className="!pb-16"
      >
        {properties.map((property) => (
          <SwiperSlide key={property.id} className="!w-auto !flex !justify-center">
            <div className="px-2 w-80 max-w-[320px] flex-shrink-0">
              <PropertyCardLuxury property={property} />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom Navigation Buttons */}
      <div className="flex items-center justify-center gap-4 mt-8">
        <button
          className={`${prevButtonClass} group p-4 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white hover:shadow-2xl transform hover:scale-110 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100`}
          aria-label="Previous slide"
        >
          <svg
            className="w-6 h-6 group-hover:translate-x-[-2px] transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        {/* Custom Pagination Dots */}
        <div className={`${paginationClass} flex gap-2 items-center`}></div>

        <button
          className={`${nextButtonClass} group p-4 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white hover:shadow-2xl transform hover:scale-110 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100`}
          aria-label="Next slide"
        >
          <svg
            className="w-6 h-6 group-hover:translate-x-[2px] transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>

      <style jsx global>{`
        .swiper-pagination-bullet-custom {
          width: 12px;
          height: 12px;
          background: #e5e7eb;
          opacity: 1;
          border-radius: 50%;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .swiper-pagination-bullet-active-custom {
          background: linear-gradient(to right, #D4AF37, #C9A961);
          width: 32px;
          border-radius: 6px;
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(212, 175, 55, 0.4);
        }

        .swiper-slide {
          transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        .swiper-slide-active {
          transform: scale(1.05) !important;
        }
      `}</style>
    </div>
  );
}
