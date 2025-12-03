'use server';

import { createServerClient } from '@/lib/supabaseServer';

// Helper function to sanitize property data for client
// Helper function to validate ID (UUID or valid number > 0)
function isValidId(id: any): boolean {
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

function sanitizeProperty(property: any): Property | null {
  if (!property) return null;
  
  // Validate ID - reject if invalid
  if (!isValidId(property.id)) {
    console.warn('Property with invalid ID skipped:', property.id, property.title);
    return null;
  }
  
  try {
    // Keep ID as string if UUID, or number if integer
    const id = typeof property.id === 'string' ? property.id : Number(property.id);
    
    return {
      id: id,
      title: String(property.title || ''),
      location: String(property.location_district || property.location || ''),
      location_district: property.location_district || null,
      price: typeof property.price === 'number' ? property.price : Number(property.price) || 0,
      area: typeof property.area === 'number' ? property.area : Number(property.area) || 0,
      description: String(property.description || ''),
      is_hot: Boolean(property.is_hot),
      sale_status: String(property.sale_status || 'Available'),
      // Convert Date to ISO string
      created_at: property.created_at 
        ? (typeof property.created_at === 'string' 
          ? property.created_at 
          : new Date(property.created_at).toISOString())
        : new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error sanitizing property:', error, property);
    return null;
  }
}

interface SearchParams {
  district?: string | null;
  land_type?: string | null;
  status?: string | null;
  min_price?: string | null;
  max_price?: string | null;
  page?: number;
  itemsPerPage?: number;
}

interface Property {
  id: number;
  title: string;
  location: string;
  location_district?: string | null;
  price: number;
  area: number;
  description: string;
  is_hot: boolean;
  sale_status: string;
  created_at: string;
}

interface SearchResult {
  properties: Property[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

// Helper function to safely convert string to number
function safeNumber(value: string | null | undefined): number | null {
  if (!value || typeof value !== 'string' || value.trim() === '') {
    return null;
  }
  
  const num = Number(value.trim());
  
  if (isNaN(num) || !isFinite(num) || num < 0) {
    return null;
  }
  
  return num;
}

// Helper function to safely trim and validate string
function safeString(value: string | null | undefined): string | null {
  if (!value || typeof value !== 'string') {
    return null;
  }
  
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function searchProperties(params: SearchParams): Promise<SearchResult> {
  try {
    const {
      district,
      land_type,
      status,
      min_price,
      max_price,
      page = 1,
      itemsPerPage = 9,
    } = params;

    // Tạo Supabase Server Client (async function trong Next.js 15+)
    const supabase = await createServerClient();

    // Safely convert and validate parameters
    const districtValue = safeString(district);
    const landTypeValue = safeString(land_type);
    const statusValue = safeString(status);
    const minPrice = safeNumber(min_price);
    const maxPrice = safeNumber(max_price);

    // Check if price filter should be applied
    const shouldApplyPriceFilter = 
      minPrice !== null && 
      maxPrice !== null && 
      minPrice >= 0 && 
      maxPrice > 0 && 
      maxPrice > minPrice;

    // Build base query with count
    let query = supabase
      .from('properties')
      .select('*', { count: 'exact' });

    // Apply district filter - search only in location_district (correct column name)
    if (districtValue) {
      const districtMap: { [key: string]: string } = {
        'duong-dong': 'Dương Đông',
        'an-thoi': 'An Thới',
        'ganh-dau': 'Gành Dầu',
        'cua-duong': 'Cửa Dương',
        'bai-thom': 'Bãi Thơm',
      };
      
      const locationSearch = districtMap[districtValue] || districtValue;
      
      if (locationSearch) {
        // Search only in location_district field (correct column name in database)
        query = query.ilike('location_district', `%${locationSearch}%`);
      }
    }

    // Apply land type filter
    if (landTypeValue) {
      const landTypeMap: { [key: string]: string } = {
        'dat-nen': 'đất nền',
        'biet-thu': 'biệt thự',
        'dat-ven-bien': 'ven biển',
        'dat-mat-tien': 'mặt tiền',
        'dat-du-an': 'dự án',
      };
      
      const typeSearch = landTypeMap[landTypeValue] || landTypeValue;
      
      if (typeSearch) {
        // Search in both description and title
        query = query.or(`description.ilike.%${typeSearch}%,title.ilike.%${typeSearch}%`);
      }
    }

    // Apply status filter with validation
    if (statusValue) {
      const validStatuses = ['Available', 'Sold', 'Reserved'];
      if (validStatuses.includes(statusValue)) {
        query = query.eq('sale_status', statusValue);
      }
    }

    // Apply price filter only if both min and max are valid
    if (shouldApplyPriceFilter && minPrice !== null && maxPrice !== null) {
      query = query.gte('price', minPrice).lte('price', maxPrice);
    }

    // Order by created_at (newest first)
    query = query.order('created_at', { ascending: false });

    // Apply pagination
    const from = (page - 1) * itemsPerPage;
    const to = from + itemsPerPage - 1;
    query = query.range(from, to);

    // Execute query
    const { data, error, count } = await query;

    if (error) {
      console.error('❌ [SEARCH] Supabase query error:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
        fullError: error
      });

      // Phân loại lỗi cụ thể
      if (error.code === '42P01') {
        console.error('❌ [SEARCH] Table properties does not exist');
        // Return empty result instead of throwing
        return {
          properties: [],
          totalCount: 0,
          currentPage: page,
          totalPages: 0,
        };
      }

      if (error.code === 'PGRST301' || error.message?.includes('permission denied')) {
        console.error('❌ [SEARCH] Permission denied');
        return {
          properties: [],
          totalCount: 0,
          currentPage: page,
          totalPages: 0,
        };
      }

      // Return empty result on other errors instead of throwing
      return {
        properties: [],
        totalCount: 0,
        currentPage: page,
        totalPages: 0,
      };
    }

    // Sanitize và filter properties trước khi trả về
    const sanitizedProperties = (data || [])
      .map(sanitizeProperty)
      .filter((p): p is Property => p !== null);

    // Calculate total pages
    const totalCount = count || 0;
    const totalPages = Math.ceil(totalCount / itemsPerPage);

    console.log('✅ [SEARCH] Search completed:', {
      found: sanitizedProperties.length,
      totalCount,
      currentPage: page,
      totalPages
    });

    return {
      properties: sanitizedProperties,
      totalCount,
      currentPage: page,
      totalPages,
    };
  } catch (error: any) {
    console.error('Error in searchProperties:', {
      message: error?.message || 'Unknown error',
      stack: error?.stack,
      fullError: error,
    });
    
    // Return empty result on error
    return {
      properties: [],
      totalCount: 0,
      currentPage: params.page || 1,
      totalPages: 0,
    };
  }
}

