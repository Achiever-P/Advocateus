/**
 * Utility functions for formatting data throughout the application
 */
const formatters = {
  /**
   * Format a date in a user-friendly way
   * @param {string|Date} date - Date to format
   * @param {Object} options - Formatting options
   * @returns {string} Formatted date string
   */
  formatDate: (date, options = {}) => {
    const defaultOptions = {
      format: 'full', // 'full', 'short', 'time', 'relative'
      includeTime: false,
      locale: 'en-US',
    };

    const config = { ...defaultOptions, ...options };
    const dateObj = date instanceof Date ? date : new Date(date);

    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      return 'Invalid date';
    }

    // For relative time format (e.g., "2 days ago")
    if (config.format === 'relative') {
      const now = new Date();
      const diffInSeconds = Math.floor((now - dateObj) / 1000);

      if (diffInSeconds < 60) {
        return 'Just now';
      } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
      } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
      } else if (diffInSeconds < 604800) {
        const days = Math.floor(diffInSeconds / 86400);
        return `${days} day${days > 1 ? 's' : ''} ago`;
      }
    }

    // For standard date formats
    const dateOptions = {
      short: { month: 'short', day: 'numeric', year: 'numeric' },
      full: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
      time: { hour: '2-digit', minute: '2-digit' },
    };

    const finalOptions = dateOptions[config.format] || dateOptions.full;

    if (config.includeTime && config.format !== 'time') {
      finalOptions.hour = '2-digit';
      finalOptions.minute = '2-digit';
    }

    return dateObj.toLocaleDateString(config.locale, finalOptions);
  },

  /**
   * Format a date specifically for legal documents
   * @param {string|Date} date - Date to format
   * @returns {string} Legally formatted date (e.g., "15th day of January, 2025")
   */
  formatLegalDate: (date) => {
    const dateObj = date instanceof Date ? date : new Date(date);

    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      return 'Invalid date';
    }

    const day = dateObj.getDate();
    const month = dateObj.toLocaleString('en-US', { month: 'long' });
    const year = dateObj.getFullYear();

    // Add ordinal suffix to day
    const ordinalSuffix = (d) => {
      if (d > 3 && d < 21) return 'th';
      switch (d % 10) {
        case 1:
          return 'st';
        case 2:
          return 'nd';
        case 3:
          return 'rd';
        default:
          return 'th';
      }
    };

    return `${day}${ordinalSuffix(day)} day of ${month}, ${year}`;
  },

  /**
   * Format a phone number in a standardized way
   * @param {string} phoneNumber - Phone number to format
   * @returns {string} Formatted phone number
   */
  formatPhoneNumber: (phoneNumber) => {
    // Remove non-digit characters
    const cleaned = ('' + phoneNumber).replace(/\D/g, '');

    // Format based on length
    if (cleaned.length === 10) {
      return `(${cleaned.substring(0, 3)}) ${cleaned.substring(3, 6)}-${cleaned.substring(6, 10)}`;
    } else if (cleaned.length === 11 && cleaned.charAt(0) === '1') {
      return `+1 (${cleaned.substring(1, 4)}) ${cleaned.substring(4, 7)}-${cleaned.substring(7, 11)}`;
    }

    // If not a standard format, return original with some formatting
    return phoneNumber;
  },

  /**
   * Format currency values
   * @param {number} amount - Amount to format
   * @param {string} currency - Currency code (default: USD)
   * @returns {string} Formatted currency string
   */
  formatCurrency: (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount);
  },

  /**
   * Format a case number in a standardized way
   * @param {string} caseNumber - Case number to format
   * @returns {string} Formatted case number
   */
  formatCaseNumber: (caseNumber) => {
    // Example format: CA-2025-12345
    if (!caseNumber) return '';

    // If already in correct format, return as is
    if (/^[A-Z]{2}-\d{4}-\d{5}$/.test(caseNumber)) {
      return caseNumber;
    }

    // Try to extract components and reformat
    const cleaned = caseNumber.toUpperCase().replace(/[^A-Z0-9]/g, '');

    if (cleaned.length >= 11 && /^[A-Z]{2}/.test(cleaned)) {
      const courtCode = cleaned.substring(0, 2);
      const year = cleaned.substring(2, 6);
      const number = cleaned.substring(6, 11);

      if (/^\d{4}$/.test(year) && /^\d{5}$/.test(number)) {
        return `${courtCode}-${year}-${number}`;
      }
    }

    // Return original if can't parse
    return caseNumber;
  },

  /**
   * Truncate text with ellipsis after a certain length
   * @param {string} text - Text to truncate
   * @param {number} length - Maximum length before truncating
   * @returns {string} Truncated text
   */
  truncateText: (text, length = 100) => {
    if (!text || text.length <= length) {
      return text;
    }
    return text.substring(0, length).trim() + '...';
  },

  /**
   * Format a file size in human-readable form
   * @param {number} bytes - Size in bytes
   * @returns {string} Formatted file size (e.g., "2.5 MB")
   */
  formatFileSize: (bytes) => {
    if (bytes === 0) return '0 Bytes';

    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));

    return parseFloat((bytes / Math.pow(1024, i)).toFixed(2)) + ' ' + sizes[i];
  },

  /**
   * Format name with proper capitalization
   * @param {string} name - Name to format
   * @returns {string} Properly formatted name
   */
  formatName: (name) => {
    if (!name) return '';

    return name
      .split(' ')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');
  },

  /**
   * Format elapsed time in chronological order (e.g., 2h 15m)
   * @param {number} minutes - Total minutes
   * @returns {string} Formatted time
   */
  formatElapsedTime: (minutes) => {
    if (minutes < 60) {
      return `${minutes}m`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return remainingMinutes > 0
        ? `${hours}h ${remainingMinutes}m`
        : `${hours}h`;
    }
  },

  /**
   * Format hearing schedule time range
   * @param {Date} startTime - Start time of hearing
   * @param {Date} endTime - End time of hearing
   * @returns {string} Formatted time range
   */
  formatHearingTimeRange: (startTime, endTime) => {
    const startDate = new Date(startTime);
    const endDate = new Date(endTime);

    const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: true };
    const dateOptions = { month: 'short', day: 'numeric', year: 'numeric' };

    const startTimeStr = startDate.toLocaleTimeString('en-US', timeOptions);
    const endTimeStr = endDate.toLocaleTimeString('en-US', timeOptions);
    const dateStr = startDate.toLocaleDateString('en-US', dateOptions);

    return `${dateStr}, ${startTimeStr} - ${endTimeStr}`;
  },
};

export default formatters;
