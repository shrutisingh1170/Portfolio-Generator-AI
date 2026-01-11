/**
 * Date validation utilities
 */

/**
 * Validates MM/YYYY format
 * @param {string} dateString - Date in MM/YYYY format
 * @returns {boolean} - True if valid
 */
export function isValidMonthYear(dateString) {
  if (!dateString || dateString.trim() === '') return true; // Empty is valid (optional field)
  
  const regex = /^(0[1-9]|1[0-2])\/(\d{4})$/;
  if (!regex.test(dateString)) return false;
  
  const [month, year] = dateString.split('/').map(Number);
  const currentYear = new Date().getFullYear();
  
  // Year should be between 1900 and current year + 1 (for future dates)
  if (year < 1900 || year > currentYear + 1) return false;
  
  return true;
}

/**
 * Validates YYYY format
 * @param {string} dateString - Date in YYYY format
 * @returns {boolean} - True if valid
 */
export function isValidYear(dateString) {
  if (!dateString || dateString.trim() === '') return true; // Empty is valid (optional field)
  
  const regex = /^\d{4}$/;
  if (!regex.test(dateString)) return false;
  
  const year = parseInt(dateString, 10);
  const currentYear = new Date().getFullYear();
  
  // Year should be between 1900 and current year + 1 (for future dates)
  if (year < 1900 || year > currentYear + 1) return false;
  
  return true;
}

/**
 * Validates MM/YYYY or YYYY format
 * @param {string} dateString - Date in MM/YYYY or YYYY format
 * @returns {boolean} - True if valid
 */
export function isValidDateFlexible(dateString) {
  if (!dateString || dateString.trim() === '') return true; // Empty is valid (optional field)
  
  // Try MM/YYYY format first
  if (isValidMonthYear(dateString)) return true;
  
  // Try YYYY format
  if (isValidYear(dateString)) return true;
  
  return false;
}

/**
 * Formats date string to MM/YYYY
 * @param {string} input - User input
 * @returns {string} - Formatted date or original input
 */
export function formatMonthYear(input) {
  if (!input) return '';
  
  // Remove any non-digit characters except /
  let cleaned = input.replace(/[^\d/]/g, '');
  
  // If only digits, try to format
  if (/^\d+$/.test(cleaned)) {
    if (cleaned.length <= 2) {
      // Just month
      return cleaned;
    } else if (cleaned.length <= 4) {
      // Month + partial year
      const month = cleaned.slice(0, 2);
      const year = cleaned.slice(2);
      if (parseInt(month) >= 1 && parseInt(month) <= 12) {
        return `${month}/${year}`;
      }
    } else if (cleaned.length <= 6) {
      // MMYYYY format
      const month = cleaned.slice(0, 2);
      const year = cleaned.slice(2);
      if (parseInt(month) >= 1 && parseInt(month) <= 12) {
        return `${month}/${year}`;
      }
    }
  }
  
  return cleaned;
}

/**
 * Formats date string to YYYY
 * @param {string} input - User input
 * @returns {string} - Formatted date or original input
 */
export function formatYear(input) {
  if (!input) return '';
  
  // Remove any non-digit characters
  let cleaned = input.replace(/\D/g, '');
  
  // Limit to 4 digits
  if (cleaned.length > 4) {
    cleaned = cleaned.slice(0, 4);
  }
  
  return cleaned;
}

/**
 * Compares two dates in MM/YYYY format
 * @param {string} startDate - Start date in MM/YYYY
 * @param {string} endDate - End date in MM/YYYY
 * @returns {boolean} - True if startDate <= endDate
 */
export function isStartBeforeEndMonthYear(startDate, endDate) {
  if (!startDate || !endDate) return true; // If either is empty, validation passes
  
  if (!isValidMonthYear(startDate) || !isValidMonthYear(endDate)) return true; // Invalid format, let format validation handle it
  
  const [startMonth, startYear] = startDate.split('/').map(Number);
  const [endMonth, endYear] = endDate.split('/').map(Number);
  
  if (startYear > endYear) return false;
  if (startYear === endYear && startMonth > endMonth) return false;
  
  return true;
}

/**
 * Compares two dates in YYYY format
 * @param {string} startDate - Start date in YYYY
 * @param {string} endDate - End date in YYYY
 * @returns {boolean} - True if startDate <= endDate
 */
export function isStartBeforeEndYear(startDate, endDate) {
  if (!startDate || !endDate) return true; // If either is empty, validation passes
  
  if (!isValidYear(startDate) || !isValidYear(endDate)) return true; // Invalid format, let format validation handle it
  
  const startYear = parseInt(startDate, 10);
  const endYear = parseInt(endDate, 10);
  
  return startYear <= endYear;
}

/**
 * Gets error message for date validation
 * @param {string} dateString - Date string to validate
 * @param {string} format - 'month-year' or 'year' or 'flexible'
 * @returns {string} - Error message or empty string if valid
 */
export function getDateErrorMessage(dateString, format = 'month-year') {
  if (!dateString || dateString.trim() === '') return ''; // Empty is valid
  
  if (format === 'month-year') {
    if (!isValidMonthYear(dateString)) {
      return 'Please enter date in MM/YYYY format (e.g., 01/2020)';
    }
  } else if (format === 'year') {
    if (!isValidYear(dateString)) {
      return 'Please enter a valid year (YYYY format, e.g., 2020)';
    }
  } else if (format === 'flexible') {
    if (!isValidDateFlexible(dateString)) {
      return 'Please enter date in MM/YYYY or YYYY format';
    }
  }
  
  return '';
}

