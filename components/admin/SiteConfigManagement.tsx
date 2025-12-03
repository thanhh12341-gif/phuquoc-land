'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function SiteConfigManagement() {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchContent();
  }, []);

  async function fetchContent() {
    try {
      const { data, error } = await supabase
        .from('site_config')
        .select('value')
        .eq('key_name', 'about_us_content')
        .single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned
      setContent(data?.value || '');
    } catch (error) {
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      // Check if record exists
      const { data: existing } = await supabase
        .from('site_config')
        .select('id')
        .eq('key_name', 'about_us_content')
        .single();

      if (existing) {
        // Update existing
        const { error } = await supabase
          .from('site_config')
          .update({ value: content })
          .eq('key_name', 'about_us_content');

        if (error) throw error;
      } else {
        // Insert new
        const { error } = await supabase
          .from('site_config')
          .insert([{ key_name: 'about_us_content', value: content }]);

        if (error) throw error;
      }

      alert('Đã lưu thành công!');
    } catch (error) {
      console.error('Error saving content:', error);
      alert('Có lỗi xảy ra khi lưu dữ liệu');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Đang tải...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-[#1a1a1a] mb-6">Chỉnh sửa trang "Về chúng tôi"</h2>
      
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <label className="block text-sm font-semibold mb-2">
          Nội dung (Hỗ trợ HTML và xuống dòng)
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={20}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none resize-none font-mono text-sm"
          placeholder="Nhập nội dung về chúng tôi..."
        />
        <div className="mt-4 flex gap-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-gradient-to-r from-[#D4AF37] to-[#C9A961] text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
          >
            {saving ? 'Đang lưu...' : 'Lưu nội dung'}
          </button>
        </div>
        <p className="mt-4 text-sm text-gray-500">
          💡 Mẹo: Bạn có thể sử dụng HTML để định dạng văn bản. Ví dụ: &lt;strong&gt;In đậm&lt;/strong&gt;, &lt;br/&gt; để xuống dòng.
        </p>
      </div>
    </div>
  );
}



