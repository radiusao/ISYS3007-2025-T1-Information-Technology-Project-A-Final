# API Validation and Sanitization Documentation

## Overview

This project implements comprehensive input validation and sanitization using Joi for schema validation and custom sanitization utilities to protect against various security threats including:

- SQL Injection
- XSS (Cross-Site Scripting)
- Path Traversal
- Null Byte Injection
- Invalid Data Types
- Malformed Input

## Architecture

### 1. Validation Middleware (`validationMiddleware.js`)

The core validation middleware factory that validates request data against Joi schemas:

```javascript
validate(schema) // Returns Express middleware
```

Features:
- Validates `body`, `params`, and `query` separately
- Returns consistent 400 error responses
- Strips unknown fields
- Performs type conversion
- Provides detailed error messages

### 2. Sanitization Utilities (`sanitizer.js`)

Provides various sanitization functions:

- `sanitizeHtml()` - Removes dangerous HTML using DOMPurify
- `sanitizeText()` - Escapes HTML entities
- `sanitizeObject()` - Recursively sanitizes objects
- `removeNullBytes()` - Prevents null byte injection
- `sanitizePath()` - Prevents directory traversal
- `sanitizeSqlIdentifier()` - Sanitizes SQL identifiers
- `sanitizeMiddleware` - Express middleware for automatic sanitization

### 3. File Validation (`fileValidationMiddleware.js`)

Secure file upload handling with:

- MIME type validation
- File extension validation
- File size limits
- Filename sanitization
- Configurable file type profiles (icon, image, document)

## Common Validators

The system provides reusable validators in `commonValidators`:

- `uuid` - UUID v4 validation
- `email` - Email validation with normalization
- `url` - URL validation
- `phone` - Phone number validation
- `safeString` - String without HTML/script tags
- `latitude`/`longitude` - Coordinate validation
- `price` - Positive number with 2 decimal places
- `date`/`time` - Date and time validation
- String length validators (`shortString`, `mediumString`, `longString`)

## Usage Examples

### 1. Route with Validation

```javascript
router.post('/', 
  requireAuth, 
  requireRole('editor'), 
  validate(createTenantSchema), 
  tenantController.createTenant
);
```

### 2. Schema Definition

```javascript
export const createTenantSchema = {
  body: Joi.object({
    tenantName: commonValidators.shortString.required(),
    website: commonValidators.url.required(),
    featured: commonValidators.boolean.default(false)
  })
};
```

### 3. File Upload

```javascript
const iconUpload = createFileUploadMiddleware('icon', ICONS_DIR);

router.post('/upload-icon',
  requireAuth,
  iconUpload.single('icon'),
  validateUploadedFile('icon'),
  controller.uploadIcon
);
```

## Security Features

### 1. Input Validation
- All inputs validated against strict schemas
- Type coercion for consistent data types
- Length limits on all string inputs
- Format validation for emails, URLs, dates

### 2. Sanitization
- Automatic HTML entity escaping
- Path traversal prevention
- Null byte removal
- SQL identifier sanitization

### 3. File Upload Security
- MIME type validation
- Extension validation
- File size limits
- Filename sanitization
- Single file upload enforcement

### 4. Error Handling
- Consistent 400 responses for validation errors
- Detailed error messages for debugging
- No sensitive information in error responses

## Best Practices

1. **Always validate input** - Never trust user input
2. **Use appropriate validators** - Choose validators that match your data type
3. **Set reasonable limits** - Prevent DoS through large inputs
4. **Sanitize for context** - Use appropriate sanitization for the output context
5. **Layer security** - Combine validation with other security measures

## Adding New Validations

1. Create a new validation schema file in `/validations`
2. Import common validators
3. Define schemas for each route
4. Apply validation middleware to routes
5. Test thoroughly with invalid inputs

## Testing Validation

Test your validation with:
- Empty values
- Wrong data types
- Oversized inputs
- Special characters
- SQL injection attempts
- XSS payloads
- Path traversal attempts

## Maintenance

- Review and update validation rules regularly
- Monitor validation errors for patterns
- Update file type configurations as needed
- Keep dependencies updated 