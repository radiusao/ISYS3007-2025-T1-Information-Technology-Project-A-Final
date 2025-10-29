import jwt from 'jsonwebtoken';
import { RBACService } from '../services/rbacService.js';
import { AuditService } from '../services/auditService.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

/**
 * Middleware to authenticate JWT tokens
 * Adds user information to req.user if token is valid
 */
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = null; // No token, user is anonymous
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ['HS256']
    });
    
    req.user = {
      id: decoded.sub,
      username: decoded.username,
      role: decoded.role
    };
    next();
  } catch (error) {
    console.error('Token verification failed:', error.message);
    req.user = null; // Invalid token, treat as anonymous
    next();
  }
};

/**
 * Middleware to require authentication
 * Returns 401 if user is not authenticated
 */
export const requireAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ['HS256']
    });
    
    req.user = {
      id: decoded.sub,
      username: decoded.username,
      role: decoded.role
    };
    next();
  } catch (error) {
    console.error('Token verification failed:', error.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

/**
 * Middleware to require specific role
 * @param {string} role - Required role (e.g., 'admin', 'editor')
 */
export const requireRole = (role) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (req.user.role !== role && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    next();
  };
};

/**
 * Middleware to require specific permission
 * @param {string} resource - Resource name (e.g., 'tours', 'events')
 * @param {string} action - Action name (e.g., 'create', 'read', 'update', 'delete')
 */
export const requirePermission = (resource, action) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      const hasPermission = await RBACService.hasPermission(req.user.id, resource, action);
      
      if (!hasPermission) {
        // Log the failed permission check
        await AuditService.logSecurityEvent({
          userId: req.user.id,
          action: 'permission.denied',
          details: {
            resource,
            action,
            path: req.path,
            method: req.method
          },
          ip: req.ip || req.connection.remoteAddress,
          userAgent: req.headers['user-agent']
        });

        return res.status(403).json({ 
          message: 'Insufficient permissions',
          required: `${resource}.${action}`
        });
      }

      next();
    } catch (error) {
      console.error('Error checking permissions:', error);
      return res.status(500).json({ message: 'Error checking permissions' });
    }
  };
};

/**
 * Middleware to require any of the specified permissions
 * @param {Array<{resource: string, action: string}>} permissions - Array of required permissions
 */
export const requireAnyPermission = (permissions) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      for (const { resource, action } of permissions) {
        const hasPermission = await RBACService.hasPermission(req.user.id, resource, action);
        if (hasPermission) {
          return next();
        }
      }

      // Log the failed permission check
      await AuditService.logSecurityEvent({
        userId: req.user.id,
        action: 'permission.denied',
        details: {
          requiredPermissions: permissions,
          path: req.path,
          method: req.method
        },
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent']
      });

      return res.status(403).json({ 
        message: 'Insufficient permissions',
        required: permissions.map(p => `${p.resource}.${p.action}`)
      });
    } catch (error) {
      console.error('Error checking permissions:', error);
      return res.status(500).json({ message: 'Error checking permissions' });
    }
  };
};

/**
 * Middleware to require all of the specified permissions
 * @param {Array<{resource: string, action: string}>} permissions - Array of required permissions
 */
export const requireAllPermissions = (permissions) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      const missingPermissions = [];
      
      for (const { resource, action } of permissions) {
        const hasPermission = await RBACService.hasPermission(req.user.id, resource, action);
        if (!hasPermission) {
          missingPermissions.push(`${resource}.${action}`);
        }
      }

      if (missingPermissions.length > 0) {
        // Log the failed permission check
        await AuditService.logSecurityEvent({
          userId: req.user.id,
          action: 'permission.denied',
          details: {
            missingPermissions,
            path: req.path,
            method: req.method
          },
          ip: req.ip || req.connection.remoteAddress,
          userAgent: req.headers['user-agent']
        });

        return res.status(403).json({ 
          message: 'Insufficient permissions',
          missing: missingPermissions
        });
      }

      next();
    } catch (error) {
      console.error('Error checking permissions:', error);
      return res.status(500).json({ message: 'Error checking permissions' });
    }
  };
};

/**
 * Get user's permissions and attach to request
 */
export const attachUserPermissions = async (req, res, next) => {
  if (!req.user) {
    req.permissions = [];
    return next();
  }

  try {
    req.permissions = await RBACService.getUserPermissions(req.user.id);
    next();
  } catch (error) {
    console.error('Error getting user permissions:', error);
    req.permissions = [];
    next();
  }
}; 