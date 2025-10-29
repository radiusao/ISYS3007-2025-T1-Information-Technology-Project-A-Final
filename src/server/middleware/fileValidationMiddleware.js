import multer from 'multer';
import path from 'path';
import { sanitizePath } from '../utils/sanitizer.js';

// Allowed file types for different upload scenarios
const FILE_TYPE_CONFIGS = {
  icon: {
    allowedMimeTypes: ['image/svg+xml'],
    allowedExtensions: ['.svg'],
    maxSize: 1 * 1024 * 1024, // 1MB
    fieldName: 'icon'
  },
  image: {
    allowedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    maxSize: 5 * 1024 * 1024, // 5MB
    fieldName: 'image'
  },
  document: {
    allowedMimeTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    allowedExtensions: ['.pdf', '.doc', '.docx'],
    maxSize: 10 * 1024 * 1024, // 10MB
    fieldName: 'document'
  }
};

/**
 * Create a file filter function for multer
 * @param {Object} config - File type configuration
 * @returns {Function} File filter function
 */
const createFileFilter = (config) => {
  return (req, file, cb) => {
    // Check MIME type
    if (!config.allowedMimeTypes.includes(file.mimetype)) {
      return cb(new Error(`Invalid file type. Allowed types: ${config.allowedMimeTypes.join(', ')}`), false);
    }

    // Check file extension
    const ext = path.extname(file.originalname).toLowerCase();
    if (!config.allowedExtensions.includes(ext)) {
      return cb(new Error(`Invalid file extension. Allowed extensions: ${config.allowedExtensions.join(', ')}`), false);
    }

    // Sanitize filename
    const sanitizedFilename = sanitizePath(file.originalname);
    if (sanitizedFilename !== file.originalname) {
      file.originalname = sanitizedFilename;
    }

    cb(null, true);
  };
};

/**
 * Create multer configuration for specific file type
 * @param {string} fileType - Type of file to handle (icon, image, document)
 * @param {string} destination - Upload destination directory
 * @returns {multer} Configured multer instance
 */
export const createFileUploadMiddleware = (fileType, destination) => {
  const config = FILE_TYPE_CONFIGS[fileType];
  
  if (!config) {
    throw new Error(`Invalid file type: ${fileType}`);
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, destination);
    },
    filename: (req, file, cb) => {
      // Generate unique filename
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const ext = path.extname(file.originalname).toLowerCase();
      const baseName = path.basename(file.originalname, ext);
      const sanitizedBaseName = sanitizePath(baseName).substring(0, 50); // Limit filename length
      cb(null, `${sanitizedBaseName}-${uniqueSuffix}${ext}`);
    }
  });

  return multer({
    storage: storage,
    fileFilter: createFileFilter(config),
    limits: {
      fileSize: config.maxSize,
      files: 1 // Only allow single file upload
    }
  });
};

/**
 * Middleware to validate uploaded file
 * @param {string} fileType - Type of file to validate
 * @returns {Function} Express middleware function
 */
export const validateUploadedFile = (fileType) => {
  return (req, res, next) => {
    const config = FILE_TYPE_CONFIGS[fileType];
    
    if (!config) {
      return res.status(500).json({ error: 'Invalid file validation configuration' });
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Additional validation can be added here
    // For example, checking file content, scanning for malware, etc.

    next();
  };
};

/**
 * Error handling middleware for multer errors
 */
export const handleFileUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size too large' });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ error: 'Too many files uploaded' });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ error: 'Unexpected field name' });
    }
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  
  if (err && err.message) {
    return res.status(400).json({ error: err.message });
  }
  
  next(err);
}; 