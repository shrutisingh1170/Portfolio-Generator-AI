/**
 * Utility functions for API-related operations
 */

/**
 * Gets axios configuration with userId header for authenticated requests
 * @param {string} userId - User ID to include in headers
 * @returns {Object} Axios config object with headers
 */
export const getAxiosConfig = (userId) => {
  if (!userId) return {};
  return {
    headers: {
      'x-user-id': userId
    }
  };
};
