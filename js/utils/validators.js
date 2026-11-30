/**
 * StayFinder Input Validation Utilities
 * Keeps form validation consistent across Login, Signup, Property, and Enquiry forms.
 */

/**
 * Checks whether a value has non-whitespace characters.
 * @param {string} value
 * @returns {boolean}
 */
export function isNonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Validates standard email format.
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  if (!isNonEmpty(email)) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Checks password strength (minimum 6 characters, matching Supabase Auth default).
 * @param {string} password
 * @returns {{ valid: boolean, message: string }}
 */
export function validatePassword(password) {
  if (!password || password.length < 6) {
    return {
      valid: false,
      message: 'Password must be at least 6 characters long.',
    };
  }
  return { valid: true, message: '' };
}

/**
 * Validates a 10-digit Indian phone number (optional country code ignored if stripped).
 * @param {string} phone
 * @returns {boolean}
 */
export function isValidPhone(phone) {
  if (!isNonEmpty(phone)) return false;
  const digitsOnly = phone.replace(/\D/g, '');
  return digitsOnly.length === 10 || (digitsOnly.length === 12 && digitsOnly.startsWith('91'));
}

/**
 * Checks whether a number is strictly greater than zero (e.g., rent or bed count).
 * @param {number|string} value
 * @returns {boolean}
 */
export function isPositiveNumber(value) {
  const num = Number(value);
  return !Number.isNaN(num) && num > 0;
}
