import { Request, Response } from 'express';
import { eventService } from '../services/eventService';
import type { Event } from '@prisma/client';

export const eventController = {
  getAllEvents: async (req: Request, res: Response) => {
    try {
      const category = req.query.category as string;
      
      let events: Event[];
      if (category && category !== 'all') {
        events = await eventService.getEventsByCategory(category);
      } else {
        events = await eventService.getAllEvents();
      }
      
      res.status(200).json(events);
    } catch (error) {
      console.error('Error fetching events:', error);
      res.status(500).json({ message: 'Error fetching events' });
    }
  },
  
  getEventById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const event = await eventService.getEventById(id);
      
      if (!event) {
        res.status(404).json({ message: 'Event not found' });
        return;
      }
      
      res.status(200).json(event);
    } catch (error) {
      console.error('Error fetching event by ID:', error);
      res.status(500).json({ message: 'Error fetching event' });
    }
  },
  
  getEventByUrl: async (req: Request, res: Response) => {
    try {
      const { url } = req.params;
      const event = await eventService.getEventByUrl(url);
      
      if (!event) {
        res.status(404).json({ message: 'Event not found' });
        return;
      }
      
      res.status(200).json(event);
    } catch (error) {
      console.error('Error fetching event by URL:', error);
      res.status(500).json({ message: 'Error fetching event' });
    }
  },
  
  createEvent: async (req: Request, res: Response) => {
    try {
      const event = await eventService.createEvent(req.body);
      res.status(201).json(event);
    } catch (error) {
      console.error('Error creating event:', error);
      res.status(500).json({ message: 'Error creating event' });
    }
  },
  
  updateEvent: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const event = await eventService.updateEvent(id, req.body);
      res.status(200).json(event);
    } catch (error) {
      console.error('Error updating event:', error);
      res.status(500).json({ message: 'Error updating event' });
    }
  },
  
  deleteEvent: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const event = await eventService.deleteEvent(id);
      res.status(200).json(event);
    } catch (error) {
      console.error('Error deleting event:', error);
      res.status(500).json({ message: 'Error deleting event' });
    }
  },
  
  getTicketedEvents: async (req: Request, res: Response) => {
    try {
      const events = await eventService.getTicketedEvents();
      res.status(200).json(events);
    } catch (error) {
      console.error('Error fetching ticketed events:', error);
      res.status(500).json({ message: 'Error fetching ticketed events' });
    }
  }
};
