/**
 * Utility functions for image-related operations
 */

const API_BASE = '/api';

/**
 * Constructs the full URL for a profile picture
 * Handles various path formats and adds cache-busting query parameter
 * @param {string} profilePicPath - Profile picture path from backend
 * @param {boolean} useCacheBust - Whether to add cache-busting query param (default: true)
 * @returns {string} Full URL for the profile picture
 */
export const getProfilePicUrl = (profilePicPath, useCacheBust = true) => {
  if (!profilePicPath) return null;

  let profilePicUrl = '';

  // Handle different path formats
  if (profilePicPath.startsWith('http')) {
    // Already a full URL
    profilePicUrl = profilePicPath;
  } else if (profilePicPath.startsWith('/uploads')) {
    // Path starting with /uploads
    profilePicUrl = `${API_BASE}${profilePicPath}`;
  } else if (profilePicPath.startsWith('/')) {
    // Path starting with /
    profilePicUrl = `${API_BASE}${profilePicPath}`;
  } else {
    // Relative path
    profilePicUrl = `${API_BASE}/${profilePicPath}`;
  }

  // Add cache-busting query parameter if requested
  if (useCacheBust) {
    profilePicUrl += `?v=${Date.now()}`;
  }

  return profilePicUrl;
};

/**
 * Gets the key for profile picture to force React re-render
 * @param {string} profilePicPath - Profile picture path
 * @param {number} keyCounter - Optional counter for key generation
 * @returns {string} Key string for React key prop
 */
export const getProfilePicKey = (profilePicPath, keyCounter = 0) => {
  return `${profilePicPath}-${keyCounter}`;
};
