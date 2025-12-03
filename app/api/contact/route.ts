import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabaseServer';

/**
 * POST /api/contact
 * Handle contact form submission
 * Allows anonymous users to submit (RLS policy allows anon INSERT)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, property_id } = body;

    // Validation
    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: 'Vui lòng nhập họ tên' },
        { status: 400 }
      );
    }

    if (!phone || !phone.trim()) {
      return NextResponse.json(
        { error: 'Vui lòng nhập số điện thoại' },
        { status: 400 }
      );
    }

    // Validate phone format (basic check - Vietnamese phone numbers)
    const phoneRegex = /^[0-9]{10,11}$/;
    const cleanPhone = phone.replace(/\s+/g, ''); // Remove spaces
    if (!phoneRegex.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'Số điện thoại không hợp lệ. Vui lòng nhập 10-11 chữ số' },
        { status: 400 }
      );
    }

    // Create Supabase client (anon client is fine since RLS allows anon INSERT)
    const supabase = await createServerClient();

    // Prepare insert data
    // Note: property_id column doesn't exist in contacts table
    // Instead, we'll store property_id in the message column
    const insertData: any = {
      name: name.trim(),
      phone: cleanPhone,
      email: null, // Email is optional
      message: property_id 
        ? `Quan tâm lô đất ID: ${property_id}` 
        : null, // Store property_id in message column
    };

    // Insert into contacts table
    const { data, error } = await supabase
      .from('contacts')
      .insert([insertData])
      .select()
      .single();

    if (error) {
      console.error('❌ [CONTACT] Supabase error:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
      });

      // Handle specific error types
      if (error.code === '42P01') {
        return NextResponse.json(
          { error: 'Bảng contacts không tồn tại trong database' },
          { status: 500 }
        );
      }

      if (error.code === 'PGRST301' || error.message.includes('permission denied') || error.message.includes('row-level security')) {
        return NextResponse.json(
          { error: 'Không có quyền gửi yêu cầu. Vui lòng kiểm tra RLS policy.' },
          { status: 403 }
        );
      }

      return NextResponse.json(
        { error: 'Có lỗi xảy ra khi gửi yêu cầu. Vui lòng thử lại sau.' },
        { status: 500 }
      );
    }

    console.log('✅ [CONTACT] Contact submitted successfully:', data);

    return NextResponse.json(
      { 
        success: true,
        message: 'Cảm ơn quý khách, chúng tôi sẽ liên lạc lại sớm!',
        data: data
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('❌ [CONTACT] Unexpected error:', error);
    return NextResponse.json(
      { error: 'Có lỗi xảy ra khi xử lý yêu cầu. Vui lòng thử lại sau.' },
      { status: 500 }
    );
  }
}
