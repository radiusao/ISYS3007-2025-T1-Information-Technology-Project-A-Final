import { Router } from 'express';
import { tourController } from '../controllers/tourController';

const router = Router();

// GET all tours (with optional category filter)
router.get('/', tourController.getAllTours);

// GET tour by ID
router.get('/id/:id', tourController.getTourById);

// GET tour by URL
router.get('/url/:url', tourController.getTourByUrl);

// POST create new tour
router.post('/', tourController.createTour);

// PUT update tour
router.put('/:id', tourController.updateTour);

// DELETE tour
router.delete('/:id', tourController.deleteTour);

export default router;
