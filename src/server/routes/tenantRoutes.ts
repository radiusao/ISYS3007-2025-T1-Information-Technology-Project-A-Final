import { Router } from 'express';
import { tenantController } from '../controllers/tenantController';

const router = Router();

// GET all tenants (with optional category/search filters)
router.get('/', tenantController.getAllTenants);

// GET featured tenants
router.get('/featured', tenantController.getFeaturedTenants);

// GET tenant by ID
router.get('/:id', tenantController.getTenantById);

// GET tenant by URL
router.get('/url/:url', tenantController.getTenantByUrl);

// POST create new tenant
router.post('/', tenantController.createTenant);

// PUT update tenant
router.put('/:id', tenantController.updateTenant);

// DELETE tenant
router.delete('/:id', tenantController.deleteTenant);

export default router;
