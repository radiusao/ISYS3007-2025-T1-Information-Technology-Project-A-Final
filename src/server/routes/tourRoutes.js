import { Router } from 'express';
import { tourController } from '../controllers/tourController.js';
import { requireAuth, requireRole, requirePermission } from '../middleware/authMiddleware.js';
import { createRateLimit } from '../middleware/rateLimitMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { sanitizeMiddleware } from '../utils/sanitizer.js';
import * as tourValidation from '../validations/tourValidation.js';

const router = Router();

// Apply sanitization middleware to all routes
router.use(sanitizeMiddleware);

// GET all tours (with optional category filter) - Public access
router.get('/', validate(tourValidation.filterToursSchema), tourController.getAllTours);

// GET tour by ID - Public access
router.get('/id/:id', validate(tourValidation.getTourByIdSchema), tourController.getTourById);

// GET tour by URL - Public access
router.get('/url/:url', validate(tourValidation.getTourByUrlSchema), tourController.getTourByUrl);

// POST create new tour - Requires authentication and tours.create permission
router.post('/', requireAuth, requirePermission('tours', 'create'), createRateLimit, validate(tourValidation.createTourSchema), tourController.createTour);

// PUT update tour - Requires authentication and tours.update permission
router.put('/:id', requireAuth, requirePermission('tours', 'update'), createRateLimit, validate(tourValidation.updateTourSchema), tourController.updateTour);

// DELETE tour - Requires authentication and tours.delete permission
router.delete('/:id', requireAuth, requirePermission('tours', 'delete'), validate(tourValidation.deleteTourSchema), tourController.deleteTour);

export default router;
