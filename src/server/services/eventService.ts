import { PrismaClient, Event } from '@prisma/client';

const prisma = new PrismaClient();

export const eventService = {
  getAllEvents: async (): Promise<Event[]> => {
    return await prisma.event.findMany();
  },
  
  getEventById: async (id: string): Promise<Event | null> => {
    return await prisma.event.findUnique({
      where: { id }
    });
  },
  
  getEventByUrl: async (url: string): Promise<Event | null> => {
    return await prisma.event.findUnique({
      where: { url }
    });
  },
  
  createEvent: async (data: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<Event> => {
    return await prisma.event.create({
      data
    });
  },
  
  updateEvent: async (id: string, data: Partial<Omit<Event, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Event> => {
    return await prisma.event.update({
      where: { id },
      data
    });
  },
  
  deleteEvent: async (id: string): Promise<Event> => {
    return await prisma.event.delete({
      where: { id }
    });
  },
  
  getEventsByCategory: async (category: string): Promise<Event[]> => {
    return await prisma.event.findMany({
      where: { category }
    });
  },
  
  getTicketedEvents: async (): Promise<Event[]> => {
    return await prisma.event.findMany({
      where: { ticketsAvailable: true }
    });
  }
};
