/**
 * StayFinder Formatting Utilities
 * Reusable helpers for formatting prices, dates, safe HTML, and facility icons.
 */

/**
 * Formats a number as Indian Rupees (e.g., 8500 -> "₹8,500").
 * @param {number|string} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  const numericAmount = Number(amount);
  if (Number.isNaN(numericAmount)) {
    return '₹0';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numericAmount);
}

/**
 * Formats an ISO date string into a readable date (e.g., "30 Nov 2026").
 * @param {string} dateString
 * @returns {string}
 */
export function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Shortens long text with "..." if it exceeds maxLength.
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function truncateText(text = '', maxLength = 100) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trim()}...`;
}

/**
 * Escapes HTML special characters to prevent XSS attacks when using innerHTML.
 * @param {string} value
 * @returns {string}
 */
export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Maps a facility name to a Bootstrap Icon class name.
 * @param {string} facility
 * @returns {string}
 */
export function getFacilityIcon(facility = '') {
  const key = facility.toLowerCase().trim();
  const iconMap = {
    'wi-fi': 'bi-wifi',
    wifi: 'bi-wifi',
    ac: 'bi-snow',
    laundry: 'bi-basket2',
    cctv: 'bi-camera-video',
    food: 'bi-cup-hot',
    meals: 'bi-cup-hot',
    parking: 'bi-p-circle',
    'power backup': 'bi-lightning-charge',
    gym: 'bi-activity',
    geyser: 'bi-droplet',
  };
  return iconMap[key] || 'bi-check-circle';
}
