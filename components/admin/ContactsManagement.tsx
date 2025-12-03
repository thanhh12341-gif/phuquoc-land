'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

interface Contact {
  id: number;
  name: string;
  phone: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function ContactsManagement() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContacts();
  }, []);

  async function fetchContacts() {
    try {
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setContacts(data || []);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleMarkAsRead = async (id: number) => {
    try {
      const { error } = await supabase
        .from('contacts')
        .update({ is_read: true })
        .eq('id', id);

      if (error) throw error;
      fetchContacts();
    } catch (error) {
      console.error('Error updating contact:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa tin nhắn này?')) return;

    try {
      const { error } = await supabase
        .from('contacts')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchContacts();
    } catch (error) {
      console.error('Error deleting contact:', error);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Đang tải...</div>;
  }

  const unreadCount = contacts.filter((c) => !c.is_read).length;

  // Helper function to render message with clickable property ID link
  const renderMessage = (message: string | null) => {
    if (!message) return <p className="text-gray-500 italic">Không có tin nhắn</p>;

    // Check if message contains "ID:" pattern (e.g., "Quan tâm lô đất ID: [UUID]")
    // Match UUID pattern: standard UUID format (8-4-4-4-12 hex characters with dashes)
    // Also support numeric IDs or other formats
    const idMatch = message.match(/ID:\s*([a-fA-F0-9-]{36}|[a-fA-F0-9]+)/i);
    
    if (idMatch && idMatch[1]) {
      const propertyId = idMatch[1].trim();
      const propertyLink = `/properties/${propertyId}`;
      
      // Split message to preserve the original format
      // Find the position of "ID: " and the ID value
      const idIndex = message.indexOf('ID:');
      if (idIndex !== -1) {
        const beforeId = message.substring(0, idIndex + 4); // "Quan tâm lô đất ID: "
        const afterId = message.substring(idIndex + 4 + propertyId.length).trim();

        return (
          <p className="text-gray-700 whitespace-pre-wrap">
            {beforeId}
            <Link
              href={propertyLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 underline font-medium transition-colors"
            >
              {propertyId}
            </Link>
            {afterId && ` ${afterId}`}
          </p>
        );
      }
    }

    // If no ID pattern found, display message as is
    return <p className="text-gray-700 whitespace-pre-wrap">{message}</p>;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[#1a1a1a]">Quản lý Liên hệ</h2>
          {unreadCount > 0 && (
            <p className="text-sm text-gray-600 mt-1">
              Có <span className="font-semibold text-[#D4AF37]">{unreadCount}</span> tin nhắn chưa đọc
            </p>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {contacts.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-gray-200">
            <p className="text-gray-500">Chưa có tin nhắn nào</p>
          </div>
        ) : (
          contacts.map((contact) => (
            <div
              key={contact.id}
              className={`bg-white rounded-xl shadow-lg p-6 border-2 transition-all ${
                !contact.is_read
                  ? 'bg-yellow-50 border-yellow-200'
                  : 'border-gray-200'
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-[#1a1a1a]">{contact.name}</h3>
                    {!contact.is_read && (
                      <span className="px-2 py-1 bg-[#D4AF37] text-white text-xs font-semibold rounded-full">
                        MỚI
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>
                      <span className="font-semibold">Điện thoại:</span> {contact.phone}
                    </p>
                    {contact.email && (
                      <p>
                        <span className="font-semibold">Email:</span> {contact.email}
                      </p>
                    )}
                    <p>
                      <span className="font-semibold">Thời gian:</span>{' '}
                      {new Date(contact.created_at).toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {!contact.is_read && (
                    <button
                      onClick={() => handleMarkAsRead(contact.id)}
                      className="px-4 py-2 bg-[#D4AF37] text-white text-sm font-semibold rounded-lg hover:bg-[#C9A961] transition-colors"
                    >
                      Đánh dấu đã đọc
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(contact.id)}
                    className="px-4 py-2 bg-red-100 text-red-700 text-sm font-semibold rounded-lg hover:bg-red-200 transition-colors"
                  >
                    Xóa
                  </button>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                {renderMessage(contact.message)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

