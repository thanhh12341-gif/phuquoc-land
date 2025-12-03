'use client';

import { useState } from 'react';
import NavbarLuxury from '@/components/NavbarLuxury';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    propertyType: '',
    location: '',
    area: '',
    price: '',
    description: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    alert('Cảm ơn bạn đã đăng ký! Chúng tôi sẽ liên hệ lại sớm nhất có thể.');
  };

  return (
    <div className="min-h-screen bg-white">
      <NavbarLuxury />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 bg-gradient-to-br from-[#1a1a1a] via-[#2d2d2d] to-[#1a1a1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Đăng <span className="bg-gradient-to-r from-[#D4AF37] to-[#C9A961] bg-clip-text text-transparent">Tin</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Đăng tin bất động sản của bạn để tiếp cận hàng nghìn khách hàng tiềm năng
          </p>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 border border-gray-100">
            <h2 className="text-3xl font-bold text-[#1a1a1a] mb-8">Thông tin bất động sản</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-[#1a1a1a] mb-2">
                    Họ và tên *
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-[#1a1a1a] mb-2">
                    Số điện thoại *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-[#1a1a1a] mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  id="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all"
                />
              </div>

              {/* Property Info */}
              <div className="pt-6 border-t border-gray-200">
                <h3 className="text-xl font-bold text-[#1a1a1a] mb-6">Thông tin bất động sản</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="propertyType" className="block text-sm font-semibold text-[#1a1a1a] mb-2">
                      Loại đất *
                    </label>
                    <select
                      id="propertyType"
                      required
                      value={formData.propertyType}
                      onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all"
                    >
                      <option value="">Chọn loại đất</option>
                      <option value="dat-nen">Đất nền</option>
                      <option value="biet-thu">Biệt thự</option>
                      <option value="dat-ven-bien">Đất ven biển</option>
                      <option value="dat-mat-tien">Đất mặt tiền</option>
                      <option value="dat-du-an">Đất dự án</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="location" className="block text-sm font-semibold text-[#1a1a1a] mb-2">
                      Vị trí *
                    </label>
                    <select
                      id="location"
                      required
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all"
                    >
                      <option value="">Chọn khu vực</option>
                      <option value="duong-dong">Dương Đông</option>
                      <option value="an-thoi">An Thới</option>
                      <option value="ganh-dau">Gành Dầu</option>
                      <option value="cua-duong">Cửa Dương</option>
                      <option value="bai-thom">Bãi Thơm</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <div>
                    <label htmlFor="area" className="block text-sm font-semibold text-[#1a1a1a] mb-2">
                      Diện tích (m²) *
                    </label>
                    <input
                      type="number"
                      id="area"
                      required
                      value={formData.area}
                      onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label htmlFor="price" className="block text-sm font-semibold text-[#1a1a1a] mb-2">
                      Giá bán (VNĐ) *
                    </label>
                    <input
                      type="text"
                      id="price"
                      required
                      placeholder="Ví dụ: 3500000000"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <label htmlFor="description" className="block text-sm font-semibold text-[#1a1a1a] mb-2">
                    Mô tả chi tiết *
                  </label>
                  <textarea
                    id="description"
                    required
                    rows={6}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all resize-none"
                    placeholder="Mô tả chi tiết về bất động sản của bạn..."
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-gray-200">
                <button
                  type="submit"
                  className="w-full py-4 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-bold text-lg rounded-xl hover:shadow-lg transform hover:scale-[1.02] transition-all duration-300"
                >
                  Đăng tin ngay
                </button>
                <p className="text-sm text-gray-500 text-center mt-4">
                  * Chúng tôi sẽ liên hệ lại với bạn trong vòng 24 giờ để xác nhận thông tin
                </p>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

