/**
 * Utility functions for formatting and data manipulation
 */

/**
 * Format price to Vietnamese currency
 * @param price - Price in VND
 * @returns Formatted price string (e.g., "3.5 tỷ VNĐ" or "350 triệu VNĐ")
 */
export function formatPrice(price: number): string {
  if (price >= 1000000000) {
    return `${(price / 1000000000).toFixed(1)} tỷ VNĐ`;
  }
  return `${(price / 1000000).toFixed(0)} triệu VNĐ`;
}

/**
 * Format price to Vietnamese currency (short version without VNĐ)
 * @param price - Price in VND
 * @returns Formatted price string (e.g., "3.5 tỷ" or "350 triệu")
 */
export function formatPriceShort(price: number): string {
  if (price >= 1000000000) {
    return `${(price / 1000000000).toFixed(1)} tỷ`;
  }
  return `${(price / 1000000).toFixed(0)} triệu`;
}

/**
 * Convert video URL to YouTube embed format
 * Supports: YouTube URLs, YouTube short URLs, TikTok URLs (converts to YouTube fallback)
 * @param url - Video URL (YouTube, TikTok, etc.)
 * @returns YouTube embed URL
 */
export function convertToYouTubeEmbed(url: string): string {
  if (!url) {
    return 'https://www.youtube.com/embed/dQw4w9WgXcQ'; // Default fallback
  }

  // If already a YouTube embed URL, return as is
  if (url.includes('youtube.com/embed/')) {
    return url;
  }

  // Extract YouTube video ID from various YouTube URL formats
  const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const youtubeMatch = url.match(youtubeRegex);
  
  if (youtubeMatch && youtubeMatch[1]) {
    return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
  }

  // If TikTok URL or other unsupported format, return default YouTube embed
  if (url.includes('tiktok.com') || url.includes('vm.tiktok.com')) {
    return 'https://www.youtube.com/embed/dQw4w9WgXcQ'; // Default fallback
  }

  // If URL doesn't match any pattern, return as is (might be a valid embed URL)
  return url;
}
