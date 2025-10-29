import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const tourService = {
  getAllTours: async () => {
    return await prisma.tour.findMany();
  },
  
  getFeaturedTours: async () => {
    return await prisma.tour.findMany({
      where: { featuredTour: true }
    });
  },
  
  getTourById: async (id) => {
    return await prisma.tour.findUnique({
      where: { id }
    });
  },
  
  getTourByUrl: async (url) => {
    return await prisma.tour.findUnique({
      where: { url }
    });
  },
  
  createTour: async (data) => {
    return await prisma.tour.create({
      data
    });
  },
  
  updateTour: async (id, data) => {
    return await prisma.tour.update({
      where: { id },
      data
    });
  },
  
  deleteTour: async (id) => {
    return await prisma.tour.delete({
      where: { id }
    });
  },
  
  getSpecialTours: async () => {
    return await prisma.tour.findMany({
      where: { special: true }
    });
  },
  
  getFamilyFriendlyTours: async () => {
    return await prisma.tour.findMany({
      where: {
        ageRequirement: {
          contains: 'All ages'
        }
      }
    });
  }
};
