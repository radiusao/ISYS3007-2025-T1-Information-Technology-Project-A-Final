import { Router } from 'express';
import { eventController } from '../controllers/eventController.js';
import { requireAuth, requireRole, requirePermission } from '../middleware/authMiddleware.js';
import { createRateLimit } from '../middleware/rateLimitMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { sanitizeMiddleware } from '../utils/sanitizer.js';
import * as eventValidation from '../validations/eventValidation.js';

const router = Router();

// Apply sanitization middleware to all routes
router.use(sanitizeMiddleware);

// GET all events (with optional category filter) - Public access
router.get('/', validate(eventValidation.filterEventsSchema), eventController.getAllEvents);

// GET ticketed events - Public access
router.get('/ticketed', eventController.getTicketedEvents);

// GET event by ID - Public access
router.get('/id/:id', validate(eventValidation.getEventByIdSchema), eventController.getEventById);

// GET event by URL - Public access
router.get('/url/:url', validate(eventValidation.getEventByUrlSchema), eventController.getEventByUrl);

// POST create new event - Requires authentication and events.create permission
router.post('/', requireAuth, requirePermission('events', 'create'), createRateLimit, validate(eventValidation.createEventSchema), eventController.createEvent);

// PUT update event - Requires authentication and events.update permission
router.put('/:id', requireAuth, requirePermission('events', 'update'), createRateLimit, validate(eventValidation.updateEventSchema), eventController.updateEvent);

// DELETE event - Requires authentication and events.delete permission
router.delete('/:id', requireAuth, requirePermission('events', 'delete'), validate(eventValidation.deleteEventSchema), eventController.deleteEvent);

export default router;
