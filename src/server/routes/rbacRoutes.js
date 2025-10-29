import express from 'express';
import { rbacController } from '../controllers/rbacController.js';
import { requireAuth, requirePermission } from '../middleware/authMiddleware.js';
import { adminRateLimit } from '../middleware/rateLimitMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { sanitizeMiddleware } from '../utils/sanitizer.js';
import * as rbacValidation from '../validations/rbacValidation.js';

const router = express.Router();

// Apply sanitization middleware to all routes
router.use(sanitizeMiddleware);

// All RBAC routes require authentication
router.use(requireAuth);

// Apply admin rate limit to all routes
router.use(adminRateLimit);

// Role management routes
router.get('/roles', requirePermission('roles', 'read'), rbacController.getAllRoles);
router.post('/roles', requirePermission('roles', 'create'), validate(rbacValidation.createRoleSchema), rbacController.createRole);
router.put('/roles/:id', requirePermission('roles', 'update'), validate(rbacValidation.updateRoleSchema), rbacController.updateRole);
router.delete('/roles/:id', requirePermission('roles', 'delete'), rbacController.deleteRole);

// Permission management routes
router.get('/permissions', requirePermission('roles', 'read'), rbacController.getAllPermissions);

// User role assignment routes
router.post('/users/assign-role', requirePermission('users', 'update'), validate(rbacValidation.assignRoleSchema), rbacController.assignRole);
router.post('/users/remove-role', requirePermission('users', 'update'), validate(rbacValidation.removeRoleSchema), rbacController.removeRole);
router.get('/users/:userId/permissions', requirePermission('users', 'read'), rbacController.getUserPermissions);

// Audit log routes
router.get('/audit-logs', requirePermission('auditlogs', 'read'), rbacController.getAuditLogs);
router.get('/audit-logs/statistics', requirePermission('auditlogs', 'read'), rbacController.getAuditStatistics);

// Initialize permissions (admin only)
router.post('/initialize', requirePermission('roles', 'create'), rbacController.initializePermissions);

export default router; 