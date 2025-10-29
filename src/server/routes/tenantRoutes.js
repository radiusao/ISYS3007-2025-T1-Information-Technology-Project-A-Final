import { Router } from 'express';
import { tenantController } from '../controllers/tenantController.js';
import { requireAuth, requireRole, requirePermission } from '../middleware/authMiddleware.js';
import { createRateLimit } from '../middleware/rateLimitMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { sanitizeMiddleware } from '../utils/sanitizer.js';
import * as tenantValidation from '../validations/tenantValidation.js';

const router = Router();

// Apply sanitization middleware to all routes
router.use(sanitizeMiddleware);

// GET all tenants (with optional category/search filters) - Public access
router.get('/', validate(tenantValidation.filterTenantsSchema), tenantController.getAllTenants);

// GET featured tenants - Public access
router.get('/featured', tenantController.getFeaturedTenants);

// GET tenant by ID - Public access
router.get('/:id', validate(tenantValidation.getTenantByIdSchema), tenantController.getTenantById);

// GET tenant by URL - Public access
router.get('/url/:url', validate(tenantValidation.getTenantByUrlSchema), tenantController.getTenantByUrl);

// POST create new tenant - Requires authentication and tenants.create permission
router.post('/', requireAuth, requirePermission('tenants', 'create'), createRateLimit, validate(tenantValidation.createTenantSchema), tenantController.createTenant);

// PUT update tenant - Requires authentication and tenants.update permission
router.put('/:id', requireAuth, requirePermission('tenants', 'update'), createRateLimit, validate(tenantValidation.updateTenantSchema), tenantController.updateTenant);

// DELETE tenant - Requires authentication and tenants.delete permission
router.delete('/:id', requireAuth, requirePermission('tenants', 'delete'), validate(tenantValidation.deleteTenantSchema), tenantController.deleteTenant);

export default router;
