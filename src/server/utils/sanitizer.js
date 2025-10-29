import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitize HTML content to prevent XSS attacks
 * @param {string} dirty - The potentially unsafe HTML string
 * @param {Object} options - DOMPurify configuration options
 * @returns {string} Sanitized HTML string
 */
export const sanitizeHtml = (dirty, options = {}) => {
  const defaultOptions = {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: ['href', 'title', 'target'],
    ALLOW_DATA_ATTR: false,
    KEEP_CONTENT: true
  };
  
  return DOMPurify.sanitize(dirty, { ...defaultOptions, ...options });
};

/**
 * Sanitize plain text by escaping HTML entities
 * @param {string} text - The text to sanitize
 * @returns {string} Escaped text
 */
export const sanitizeText = (text) => {
  if (typeof text !== 'string') return '';
  
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

/**
 * Sanitize object recursively
 * @param {Object} obj - Object to sanitize
 * @param {Function} sanitizer - Sanitization function to apply
 * @returns {Object} Sanitized object
 */
export const sanitizeObject = (obj, sanitizer = sanitizeText) => {
  if (obj === null || obj === undefined) return obj;
  
  if (typeof obj === 'string') {
    return sanitizer(obj);
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item, sanitizer));
  }
  
  if (typeof obj === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = sanitizeObject(value, sanitizer);
    }
    return sanitized;
  }
  
  return obj;
};

/**
 * Remove null bytes from strings to prevent null byte injection
 * @param {string} str - String to clean
 * @returns {string} Cleaned string
 */
export const removeNullBytes = (str) => {
  if (typeof str !== 'string') return str;
  return str.replace(/\0/g, '');
};

/**
 * Sanitize file paths to prevent directory traversal
 * @param {string} path - File path to sanitize
 * @returns {string} Sanitized path
 */
export const sanitizePath = (path) => {
  if (typeof path !== 'string') return '';
  
  // Remove null bytes
  let cleaned = removeNullBytes(path);
  
  // Remove directory traversal patterns
  cleaned = cleaned.replace(/\.\./g, '');
  cleaned = cleaned.replace(/[<>"|?*]/g, '');
  
  // Normalize slashes
  cleaned = cleaned.replace(/\\/g, '/');
  
  // Remove multiple slashes
  cleaned = cleaned.replace(/\/+/g, '/');
  
  return cleaned;
};

/**
 * Sanitize SQL identifiers (table names, column names)
 * @param {string} identifier - SQL identifier to sanitize
 * @returns {string} Sanitized identifier
 */
export const sanitizeSqlIdentifier = (identifier) => {
  if (typeof identifier !== 'string') return '';
  
  // Only allow alphanumeric characters and underscores
  return identifier.replace(/[^a-zA-Z0-9_]/g, '');
};

/**
 * Middleware to automatically sanitize request data
 */
export const sanitizeMiddleware = (req, res, next) => {
  // Sanitize body
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  
  // Sanitize query parameters
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query);
  }
  
  // Sanitize URL parameters
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeObject(req.params);
  }
  
  next();
}; 