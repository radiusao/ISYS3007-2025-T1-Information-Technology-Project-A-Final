import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const eventService = {
  getAllEvents: async () => {
    return await prisma.event.findMany();
  },
  
  getEventById: async (id) => {
    return await prisma.event.findUnique({
      where: { id }
    });
  },
  
  getEventByUrl: async (url) => {
    return await prisma.event.findUnique({
      where: { url }
    });
  },
  
  createEvent: async (data) => {
    return await prisma.event.create({
      data
    });
  },
  
  updateEvent: async (id, data) => {
    return await prisma.event.update({
      where: { id },
      data
    });
  },
  
  deleteEvent: async (id) => {
    return await prisma.event.delete({
      where: { id }
    });
  },
  
  getEventsByCategory: async (category) => {
    return await prisma.event.findMany({
      where: { category }
    });
  },
  
  getTicketedEvents: async () => {
    return await prisma.event.findMany({
      where: { ticketsAvailable: true }
    });
  }
};
