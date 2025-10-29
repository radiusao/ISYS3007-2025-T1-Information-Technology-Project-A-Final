const { verifyAccessToken, extractTokenFromHeader } = require('./jwt');

/**
 * Authenticate request by verifying JWT token
 * @param {Object} event - Netlify function event object
 * @returns {Object} Authentication result with user data or error
 */
function authenticateRequest(event) {
  const authHeader = event.headers.authorization || event.headers.Authorization;
  
  if (!authHeader) {
    return {
      isAuthenticated: false,
      error: 'No authorization header provided',
      statusCode: 401
    };
  }

  const token = extractTokenFromHeader(authHeader);
  
  if (!token) {
    return {
      isAuthenticated: false,
      error: 'Invalid authorization header format',
      statusCode: 401
    };
  }

  const decoded = verifyAccessToken(token);
  
  if (!decoded) {
    return {
      isAuthenticated: false,
      error: 'Invalid or expired token',
      statusCode: 401
    };
  }

  return {
    isAuthenticated: true,
    user: {
      id: decoded.sub,
      username: decoded.username,
      role: decoded.role
    }
  };
}

/**
 * Check if user has required role
 * @param {string} userRole - User's role from token
 * @param {string[]} allowedRoles - Array of allowed roles
 * @returns {boolean} True if user has required role
 */
function hasRequiredRole(userRole, allowedRoles) {
  return allowedRoles.includes(userRole);
}

/**
 * Middleware to require authentication
 * @param {Function} handler - The actual handler function
 * @param {Object} options - Options for authentication
 * @returns {Function} Wrapped handler function
 */
function requireAuth(handler, options = {}) {
  const { roles = [] } = options;

  return async (event, context) => {
    // Skip auth for OPTIONS requests (CORS preflight)
    if (event.httpMethod === 'OPTIONS') {
      return handler(event, context);
    }

    const authResult = authenticateRequest(event);

    if (!authResult.isAuthenticated) {
      return {
        statusCode: authResult.statusCode,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ error: authResult.error })
      };
    }

    // Check role if specified
    if (roles.length > 0 && !hasRequiredRole(authResult.user.role, roles)) {
      return {
        statusCode: 403,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ error: 'Insufficient permissions' })
      };
    }

    // Add user to event for use in handler
    event.user = authResult.user;

    return handler(event, context);
  };
}

module.exports = {
  authenticateRequest,
  hasRequiredRole,
  requireAuth
}; 