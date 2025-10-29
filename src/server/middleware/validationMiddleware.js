import Joi from 'joi';

/**
 * Middleware factory to validate request data against a Joi schema
 * @param {Object} schema - Object containing validation schemas for different request parts
 * @param {Joi.Schema} schema.body - Schema for request body validation
 * @param {Joi.Schema} schema.params - Schema for URL parameters validation
 * @param {Joi.Schema} schema.query - Schema for query parameters validation
 * @returns {Function} Express middleware function
 */
export const validate = (schema) => {
  return async (req, res, next) => {
    try {
      // Validate each part of the request if schema is provided
      const validationErrors = [];

      // Validate request body
      if (schema.body && req.body) {
        const { error, value } = schema.body.validate(req.body, {
          abortEarly: false,
          stripUnknown: true, // Remove unknown fields
          convert: true // Type conversion
        });
        
        if (error) {
          validationErrors.push(...error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message,
            type: 'body'
          })));
        } else {
          req.body = value; // Replace with sanitized value
        }
      }

      // Validate URL parameters
      if (schema.params && req.params) {
        const { error, value } = schema.params.validate(req.params, {
          abortEarly: false,
          stripUnknown: true,
          convert: true
        });
        
        if (error) {
          validationErrors.push(...error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message,
            type: 'params'
          })));
        } else {
          req.params = value;
        }
      }

      // Validate query parameters
      if (schema.query && req.query) {
        const { error, value } = schema.query.validate(req.query, {
          abortEarly: false,
          stripUnknown: true,
          convert: true
        });
        
        if (error) {
          validationErrors.push(...error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message,
            type: 'query'
          })));
        } else {
          req.query = value;
        }
      }

      // If there are validation errors, return 400 response
      if (validationErrors.length > 0) {
        return res.status(400).json({
          error: 'Validation failed',
          details: validationErrors
        });
      }

      // All validations passed
      next();
    } catch (error) {
      console.error('Validation middleware error:', error);
      res.status(500).json({
        error: 'Internal server error during validation'
      });
    }
  };
};

/**
 * Common validation patterns
 */
export const commonValidators = {
  // UUID v4 pattern
  uuid: Joi.string().guid({ version: 'uuidv4' }),
  
  // Email validation
  email: Joi.string().email().lowercase().trim(),
  
  // URL validation
  url: Joi.string().uri().trim(),
  
  // Phone number (basic pattern)
  phone: Joi.string().pattern(/^[\d\s\-\+\(\)]+$/).min(10).max(20),
  
  // Safe string (no HTML/script tags)
  safeString: Joi.string().trim().pattern(/^[^<>]*$/),
  
  // Pagination
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  
  // Coordinates
  latitude: Joi.number().min(-90).max(90),
  longitude: Joi.number().min(-180).max(180),
  
  // Common string lengths
  shortString: Joi.string().trim().min(1).max(100),
  mediumString: Joi.string().trim().min(1).max(500),
  longString: Joi.string().trim().min(1).max(5000),
  
  // Boolean
  boolean: Joi.boolean(),
  
  // Date/time
  date: Joi.date().iso(),
  time: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  
  // Price (positive number with up to 2 decimal places)
  price: Joi.number().positive().precision(2),
  
  // Positive integer
  positiveInt: Joi.number().integer().positive()
}; 