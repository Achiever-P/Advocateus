/**
 * Helper utilities for common functionality throughout the application
 */
const helpers = {
  /**
   * Generate a random ID for temporary use
   * @param {number} length - Length of the ID
   * @returns {string} Random ID
   */
  generateRandomId: (length = 10) => {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  /**
   * Debounce function to limit how often a function can be called
   * @param {Function} func - Function to debounce
   * @param {number} wait - Milliseconds to wait
   * @returns {Function} Debounced function
   */
  debounce: (func, wait = 300) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  /**
   * Throttle function to limit how often a function can be called
   * @param {Function} func - Function to throttle
   * @param {number} limit - Time limit in milliseconds
   * @returns {Function} Throttled function
   */
  throttle: (func, limit = 300) => {
    let inThrottle;
    return function executedFunction(...args) {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => {
          inThrottle = false;
        }, limit);
      }
    };
  },

  /**
   * Deep clone an object
   * @param {Object} obj - Object to clone
   * @returns {Object} Cloned object
   */
  deepClone: (obj) => {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    if (obj instanceof Date) {
      return new Date(obj.getTime());
    }

    if (obj instanceof Array) {
      return obj.map((item) => helpers.deepClone(item));
    }

    if (obj instanceof Object) {
      const copy = {};
      Object.keys(obj).forEach((key) => {
        copy[key] = helpers.deepClone(obj[key]);
      });
      return copy;
    }

    return obj;
  },

  /**
   * Check if two objects are equal
   * @param {Object} obj1 - First object
   * @param {Object} obj2 - Second object
   * @returns {boolean} Whether objects are equal
   */
  isEqual: (obj1, obj2) => {
    if (obj1 === obj2) return true;

    if (
      obj1 === null ||
      obj2 === null ||
      typeof obj1 !== 'object' ||
      typeof obj2 !== 'object'
    ) {
      return obj1 === obj2;
    }

    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);

    if (keys1.length !== keys2.length) return false;

    return keys1.every(
      (key) => keys2.includes(key) && helpers.isEqual(obj1[key], obj2[key])
    );
  },

  /**
   * Convert array to object with specified key
   * @param {Array} array - Array to convert
   * @param {string} key - Property to use as object key
   * @returns {Object} Object with array items as values
   */
  arrayToObject: (array, key) => {
    return array.reduce((result, item) => {
      result[item[key]] = item;
      return result;
    }, {});
  },

  /**
   * Group array items by a property
   * @param {Array} array - Array to group
   * @param {string} key - Property to group by
   * @returns {Object} Grouped object
   */
  groupBy: (array, key) => {
    return array.reduce((result, item) => {
      const groupKey = item[key];
      if (!result[groupKey]) {
        result[groupKey] = [];
      }
      result[groupKey].push(item);
      return result;
    }, {});
  },

  /**
   * Sort array of objects by property
   * @param {Array} array - Array to sort
   * @param {string} key - Property to sort by
   * @param {boolean} ascending - Whether to sort ascending
   * @returns {Array} Sorted array
   */
  sortBy: (array, key, ascending = true) => {
    return [...array].sort((a, b) => {
      // Handle dates
      if (a[key] instanceof Date && b[key] instanceof Date) {
        return ascending
          ? a[key].getTime() - b[key].getTime()
          : b[key].getTime() - a[key].getTime();
      }

      // Handle strings
      if (typeof a[key] === 'string' && typeof b[key] === 'string') {
        return ascending
          ? a[key].localeCompare(b[key])
          : b[key].localeCompare(a[key]);
      }

      // Handle numbers
      return ascending ? a[key] - b[key] : b[key] - a[key];
    });
  },

  /**
   * Extract search params from URL
   * @returns {Object} Object containing URL search params
   */
  getQueryParams: () => {
    const params = new URLSearchParams(window.location.search);
    const result = {};
    for (const [key, value] of params.entries()) {
      result[key] = value;
    }
    return result;
  },

  /**
   * Add URL search params without page refresh
   * @param {Object} params - Key-value pairs to add to URL
   */
  updateUrlParams: (params) => {
    const url = new URL(window.location.href);
    Object.entries(params).forEach(([key, value]) => {
      if (value === null || value === undefined) {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, value);
      }
    });
    window.history.pushState({}, '', url);
  },

  /**
   * Format a URL with path parameters
   * @param {string} url - URL with placeholders
   * @param {Object} params - Values for placeholders
   * @returns {string} Formatted URL
   */
  formatUrl: (url, params) => {
    let formattedUrl = url;
    Object.entries(params).forEach(([key, value]) => {
      formattedUrl = formattedUrl.replace(`:${key}`, encodeURIComponent(value));
    });
    return formattedUrl;
  },

  /**
   * Extract the file extension from a filename
   * @param {string} filename - Filename with extension
   * @returns {string} File extension
   */
  getFileExtension: (filename) => {
    if (!filename) return '';
    return filename.split('.').pop().toLowerCase();
  },

  /**
   * Get file icon based on file type
   * @param {string} fileType - MIME type or file extension
   * @returns {string} Icon name
   */
  getFileIcon: (fileType) => {
    const type = fileType.toLowerCase();

    // Common document types
    if (type.includes('pdf') || type.endsWith('.pdf')) {
      return 'file-pdf';
    }

    if (
      type.includes('word') ||
      type.includes('docx') ||
      type.endsWith('.doc') ||
      type.endsWith('.docx')
    ) {
      return 'file-word';
    }

    if (
      type.includes('excel') ||
      type.includes('sheet') ||
      type.endsWith('.xls') ||
      type.endsWith('.xlsx')
    ) {
      return 'file-excel';
    }

    if (
      type.includes('powerpoint') ||
      type.endsWith('.ppt') ||
      type.endsWith('.pptx')
    ) {
      return 'file-powerpoint';
    }

    // Images
    if (
      type.includes('image') ||
      ['.jpg', '.jpeg', '.png', '.gif', '.svg'].some((ext) =>
        type.endsWith(ext)
      )
    ) {
      return 'file-image';
    }

    // Text files
    if (type.includes('text') || type.endsWith('.txt')) {
      return 'file-text';
    }

    // Compressed files
    if (
      ['.zip', '.rar', '.7z', '.tar', '.gz'].some((ext) => type.endsWith(ext))
    ) {
      return 'file-archive';
    }

    // Default
    return 'file';
  },

  /**
   * Capitalize first letter of a string
   * @param {string} str - String to capitalize
   * @returns {string} Capitalized string
   */
  capitalize: (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  },

  /**
   * Check if a string contains a substring, case insensitive
   * @param {string} str - String to search in
   * @param {string} search - Substring to search for
   * @returns {boolean} Whether string contains substring
   */
  containsIgnoreCase: (str, search) => {
    if (!str || !search) return false;
    return str.toLowerCase().includes(search.toLowerCase());
  },

  /**
   * Get time differences in various units
   * @param {Date|string} date1 - First date
   * @param {Date|string} date2 - Second date
   * @returns {Object} Time differences in various units
   */
  getTimeDifference: (date1, date2) => {
    const d1 = date1 instanceof Date ? date1 : new Date(date1);
    const d2 = date2 instanceof Date ? date2 : new Date(date2);

    const diffMs = Math.abs(d2 - d1);
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(
      (diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return {
      days: diffDays,
      hours: diffHours,
      minutes: diffMinutes,
      totalHours: Math.floor(diffMs / (1000 * 60 * 60)),
      totalMinutes: Math.floor(diffMs / (1000 * 60)),
      totalSeconds: Math.floor(diffMs / 1000),
    };
  },

  /**
   * Convert time to appropriate format for calendars
   * @param {Date} date - Date to format
   * @returns {Object} Formatted time for calendar
   */
  formatCalendarDateTime: (date) => {
    if (!date) return null;

    const dateObj = date instanceof Date ? date : new Date(date);

    return {
      year: dateObj.getFullYear(),
      month: dateObj.getMonth(), // 0-based
      day: dateObj.getDate(),
      hour: dateObj.getHours(),
      minute: dateObj.getMinutes(),
    };
  },

  /**
   * Check if date is today
   * @param {Date|string} date - Date to check
   * @returns {boolean} Whether date is today
   */
  isToday: (date) => {
    const today = new Date();
    const dateObj = date instanceof Date ? date : new Date(date);

    return (
      dateObj.getDate() === today.getDate() &&
      dateObj.getMonth() === today.getMonth() &&
      dateObj.getFullYear() === today.getFullYear()
    );
  },

  /**
   * Check if date is in the past
   * @param {Date|string} date - Date to check
   * @returns {boolean} Whether date is in the past
   */
  isPast: (date) => {
    const now = new Date();
    const dateObj = date instanceof Date ? date : new Date(date);

    return dateObj < now;
  },

  /**
   * Parse and format URL-encoded data
   * @param {string} data - URL-encoded data
   * @returns {Object} Parsed object
   */
  parseUrlEncodedData: (data) => {
    if (!data) return {};

    const result = {};
    const pairs = data.split('&');

    pairs.forEach((pair) => {
      const [key, value] = pair.split('=');
      if (key && value) {
        result[decodeURIComponent(key)] = decodeURIComponent(value);
      }
    });

    return result;
  },

  /**
   * Format phone number for API calls
   * @param {string} phoneNumber - Phone number to format
   * @returns {string} Formatted phone number (digits only)
   */
  formatPhoneForApi: (phoneNumber) => {
    if (!phoneNumber) return '';
    return phoneNumber.replace(/\D/g, '');
  },

  /**
   * Detect browser and device
   * @returns {Object} Browser and device information
   */
  detectBrowser: () => {
    const userAgent = navigator.userAgent;
    let browser = 'Unknown';
    let device = 'Desktop';

    // Detect browser
    if (userAgent.indexOf('Firefox') > -1) {
      browser = 'Firefox';
    } else if (userAgent.indexOf('SamsungBrowser') > -1) {
      browser = 'Samsung Browser';
    } else if (
      userAgent.indexOf('Opera') > -1 ||
      userAgent.indexOf('OPR') > -1
    ) {
      browser = 'Opera';
    } else if (userAgent.indexOf('Edge') > -1) {
      browser = 'Edge';
    } else if (userAgent.indexOf('Chrome') > -1) {
      browser = 'Chrome';
    } else if (userAgent.indexOf('Safari') > -1) {
      browser = 'Safari';
    } else if (
      userAgent.indexOf('MSIE') > -1 ||
      userAgent.indexOf('Trident') > -1
    ) {
      browser = 'Internet Explorer';
    }

    // Detect device
    if (
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        userAgent
      )
    ) {
      device = 'Mobile';

      if (/iPad|Android(?!.*Mobile)/i.test(userAgent)) {
        device = 'Tablet';
      }
    }

    return { browser, device };
  },
};

export default helpers;
