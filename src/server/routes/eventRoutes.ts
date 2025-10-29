import { Router } from 'express';
import { eventController } from '../controllers/eventController';

const router = Router();

// GET all events (with optional category filter)
router.get('/', eventController.getAllEvents);

// GET ticketed events
router.get('/ticketed', eventController.getTicketedEvents);

// GET event by ID
router.get('/id/:id', eventController.getEventById);

// GET event by URL
router.get('/url/:url', eventController.getEventByUrl);

// POST create new event
router.post('/', eventController.createEvent);

// PUT update event
router.put('/:id', eventController.updateEvent);

// DELETE event
router.delete('/:id', eventController.deleteEvent);

export default router;
