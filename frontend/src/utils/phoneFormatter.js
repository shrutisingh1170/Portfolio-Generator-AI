/**
 * Phone number formatting utilities
 * Supports major country codes (1-3 digits) + 10 digit phone number
 */

/**
 * Formats phone number as user types
 * Supports formats like: +91 98765 43210, +1 (555) 123-4567
 * @param {string} input - Raw phone input
 * @returns {string} - Formatted phone number
 */
export function formatPhoneNumber(input) {
  if (!input) return '';
  
  // Remove all non-digit characters except + at the start
  let cleaned = input.replace(/[^\d+]/g, '');
  
  // Ensure + is only at the start
  if (cleaned.includes('+')) {
    const plusIndex = cleaned.indexOf('+');
    if (plusIndex > 0) {
      cleaned = cleaned.replace(/\+/g, '');
      cleaned = '+' + cleaned;
    }
  } else if (cleaned.length > 0 && !cleaned.startsWith('+')) {
    // If no + and starts with digit, assume it's part of number (don't add + automatically)
    // User can add + manually
  }
  
  // If starts with +, extract country code and number
  if (cleaned.startsWith('+')) {
    const withoutPlus = cleaned.slice(1);
    
    // Country codes: 1 digit (US/Canada), 2 digits (most countries), 3 digits (some countries)
    // Try to detect country code length
    let countryCode = '';
    let number = '';
    
    if (withoutPlus.length === 0) {
      return '+';
    }
    
    // Check for 1-digit country code (US, Canada: +1)
    if (withoutPlus.length <= 1 || (withoutPlus[0] === '1' && withoutPlus.length <= 11)) {
      // Could be +1 (US/Canada) - 1 digit country code, 10 digit number
      if (withoutPlus[0] === '1' && withoutPlus.length > 1) {
        countryCode = '1';
        number = withoutPlus.slice(1);
      } else if (withoutPlus.length === 1) {
        return '+' + withoutPlus;
      } else {
        // Not +1, treat as 2-digit country code
        countryCode = withoutPlus.slice(0, 2);
        number = withoutPlus.slice(2);
      }
    } else if (withoutPlus.length <= 2) {
      // Could be 2-digit country code
      countryCode = withoutPlus.slice(0, 2);
      number = withoutPlus.slice(2);
    } else {
      // Try 2-digit country code first (most common)
      // Major 2-digit codes: 91 (India), 44 (UK), 86 (China), 81 (Japan), 49 (Germany), etc.
      const twoDigitCode = withoutPlus.slice(0, 2);
      const remaining = withoutPlus.slice(2);
      
      // If remaining is 10 digits or less, it's likely a 2-digit country code
      if (remaining.length <= 10) {
        countryCode = twoDigitCode;
        number = remaining;
      } else {
        // Try 3-digit country code
        countryCode = withoutPlus.slice(0, 3);
        number = withoutPlus.slice(3);
      }
    }
    
    // Format the number part (10 digits)
    if (number.length > 0) {
      // For US/Canada (+1): Format as (XXX) XXX-XXXX
      if (countryCode === '1' && number.length <= 10) {
        if (number.length <= 3) {
          return `+${countryCode} (${number}`;
        } else if (number.length <= 6) {
          return `+${countryCode} (${number.slice(0, 3)}) ${number.slice(3)}`;
        } else {
          return `+${countryCode} (${number.slice(0, 3)}) ${number.slice(3, 6)}-${number.slice(6, 10)}`;
        }
      } else {
        // For other countries: Format as +XX XXXXX XXXXX (5-5 split) or +XXX XXXXX XXXXX
        if (number.length <= 5) {
          return `+${countryCode} ${number}`;
        } else if (number.length <= 10) {
          return `+${countryCode} ${number.slice(0, 5)} ${number.slice(5, 10)}`;
        } else {
          // Limit to 10 digits
          return `+${countryCode} ${number.slice(0, 5)} ${number.slice(5, 10)}`;
        }
      }
    } else {
      return '+' + countryCode;
    }
  } else {
    // No + sign, just digits - limit to reasonable length
    if (cleaned.length > 15) {
      cleaned = cleaned.slice(0, 15);
    }
    return cleaned;
  }
}

/**
 * Validates phone number format
 * @param {string} phone - Phone number to validate
 * @returns {object} - { isValid: boolean, error: string, digits: number }
 */
export function validatePhoneNumber(phone) {
  if (!phone || phone.trim() === '') {
    return { isValid: true, error: '', digits: 0 }; // Empty is valid (optional)
  }
  
  // Extract digits only
  const digitsOnly = phone.replace(/\D/g, '');
  
  // Must start with country code
  if (!phone.startsWith('+')) {
    return {
      isValid: false,
      error: 'Phone number must start with country code (e.g., +91)',
      digits: digitsOnly.length
    };
  }
  
  // Country code should be 1-3 digits
  const withoutPlus = phone.slice(1).replace(/\D/g, '');
  if (withoutPlus.length < 2) {
    return {
      isValid: false,
      error: 'Please enter country code (1-3 digits)',
      digits: withoutPlus.length
    };
  }
  
  // Check country code length
  let countryCodeLength = 0;
  let numberDigits = 0;
  
  // Try to determine country code length
  if (withoutPlus[0] === '1' && withoutPlus.length >= 2) {
    // US/Canada: +1 (1 digit country code)
    countryCodeLength = 1;
    numberDigits = withoutPlus.length - 1;
  } else if (withoutPlus.length >= 2) {
    // Try 2-digit country code first (most common)
    const twoDigitCode = withoutPlus.slice(0, 2);
    const remaining = withoutPlus.slice(2);
    
    // Common 2-digit country codes
    const commonTwoDigitCodes = ['91', '44', '86', '81', '49', '33', '39', '34', '61', '82', '7', '55', '52'];
    
    if (commonTwoDigitCodes.includes(twoDigitCode) || remaining.length <= 10) {
      countryCodeLength = 2;
      numberDigits = remaining.length;
    } else {
      // Try 3-digit country code
      countryCodeLength = 3;
      numberDigits = withoutPlus.length - 3;
    }
  }
  
  // Phone number should have 10 digits (after country code)
  if (numberDigits < 7) {
    return {
      isValid: false,
      error: 'Phone number too short (minimum 7 digits after country code)',
      digits: numberDigits
    };
  } else if (numberDigits > 15) {
    return {
      isValid: false,
      error: 'Phone number too long (maximum 15 digits after country code)',
      digits: numberDigits
    };
  } else if (numberDigits !== 10 && numberDigits < 10) {
    return {
      isValid: false,
      error: `Phone number should have 10 digits (currently ${numberDigits})`,
      digits: numberDigits
    };
  }
  
  // Total length check (including formatting)
  if (phone.length > 20) {
    return {
      isValid: false,
      error: 'Phone number too long (max 20 characters)',
      digits: numberDigits
    };
  }
  
  return {
    isValid: true,
    error: '',
    digits: numberDigits,
    countryCodeLength: countryCodeLength
  };
}

/**
 * Gets the number of digits in phone number (excluding formatting)
 * @param {string} phone - Phone number
 * @returns {number} - Number of digits
 */
export function getPhoneDigits(phone) {
  if (!phone) return 0;
  return phone.replace(/\D/g, '').length;
}

