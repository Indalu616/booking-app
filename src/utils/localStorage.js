/**
 * localStorage utility functions
 * Abstracts localStorage access and provides type-safe operations
 */

export const storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error reading from localStorage key "${key}":`, error);
      return null;
    }
  },

  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error writing to localStorage key "${key}":`, error);
      return false;
    }
  },

  remove: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
      return false;
    }
  },

  clear: () => {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  },
};

// Storage keys
export const STORAGE_KEYS = {
  USER: 'booking_app_user',
  TOKEN: 'booking_app_token',
  BOOKINGS: 'booking_app_bookings',
  PAYMENTS: 'booking_app_payments',
  NOTIFICATIONS: 'booking_app_notifications',
  SEARCH_CACHE: 'booking_app_search_cache',
};
