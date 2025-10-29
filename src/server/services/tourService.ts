import { PrismaClient, Tour } from '@prisma/client';

const prisma = new PrismaClient();

export const tourService = {
  getAllTours: async (): Promise<Tour[]> => {
    return await prisma.tour.findMany();
  },
  
  getFeaturedTours: async (): Promise<Tour[]> => {
    return await prisma.tour.findMany({
      where: { featuredTour: true }
    });
  },
  
  getTourById: async (id: string): Promise<Tour | null> => {
    return await prisma.tour.findUnique({
      where: { id }
    });
  },
  
  getTourByUrl: async (url: string): Promise<Tour | null> => {
    return await prisma.tour.findUnique({
      where: { url }
    });
  },
  
  createTour: async (data: Omit<Tour, 'id' | 'createdAt' | 'updatedAt'>): Promise<Tour> => {
    return await prisma.tour.create({
      data
    });
  },
  
  updateTour: async (id: string, data: Partial<Omit<Tour, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Tour> => {
    return await prisma.tour.update({
      where: { id },
      data
    });
  },
  
  deleteTour: async (id: string): Promise<Tour> => {
    return await prisma.tour.delete({
      where: { id }
    });
  },
  
  getSpecialTours: async (): Promise<Tour[]> => {
    return await prisma.tour.findMany({
      where: { special: true }
    });
  },
  
  getFamilyFriendlyTours: async (): Promise<Tour[]> => {
    return await prisma.tour.findMany({
      where: {
        ageRequirement: {
          contains: 'All ages'
        }
      }
    });
  }
};
