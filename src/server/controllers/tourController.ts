import { Request, Response } from 'express';
import { tourService } from '../services/tourService';

export const tourController = {
  getAllTours: async (req: Request, res: Response): Promise<void> => {
    try {
      const category = req.query.category as string;
      
      let tours;
      if (category === 'featured') {
        tours = await tourService.getFeaturedTours();
      } else if (category === 'family') {
        tours = await tourService.getFamilyFriendlyTours();
      } else if (category === 'special') {
        tours = await tourService.getSpecialTours();
      } else {
        tours = await tourService.getAllTours();
      }
      
      res.status(200).json(tours);
    } catch (error) {
      console.error('Error fetching tours:', error);
      res.status(500).json({ message: 'Error fetching tours' });
    }
  },
  
  getTourById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const tour = await tourService.getTourById(id);
      
      if (!tour) {
        res.status(404).json({ message: 'Tour not found' });
        return;
      }
      
      res.status(200).json(tour);
    } catch (error) {
      console.error('Error fetching tour by ID:', error);
      res.status(500).json({ message: 'Error fetching tour' });
    }
  },
  
  getTourByUrl: async (req: Request, res: Response): Promise<void> => {
    try {
      const { url } = req.params;
      const tour = await tourService.getTourByUrl(url);
      
      if (!tour) {
        res.status(404).json({ message: 'Tour not found' });
        return;
      }
      
      res.status(200).json(tour);
    } catch (error) {
      console.error('Error fetching tour by URL:', error);
      res.status(500).json({ message: 'Error fetching tour' });
    }
  },
  
  createTour: async (req: Request, res: Response): Promise<void> => {
    try {
      const tour = await tourService.createTour(req.body);
      res.status(201).json(tour);
    } catch (error) {
      console.error('Error creating tour:', error);
      res.status(500).json({ message: 'Error creating tour' });
    }
  },
  
  updateTour: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const tour = await tourService.updateTour(id, req.body);
      res.status(200).json(tour);
    } catch (error) {
      console.error('Error updating tour:', error);
      res.status(500).json({ message: 'Error updating tour' });
    }
  },
  
  deleteTour: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const tour = await tourService.deleteTour(id);
      res.status(200).json(tour);
    } catch (error) {
      console.error('Error deleting tour:', error);
      res.status(500).json({ message: 'Error deleting tour' });
    }
  }
};
