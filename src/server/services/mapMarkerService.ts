import { PrismaClient, MapMarker } from '@prisma/client';

const prisma = new PrismaClient();

export const mapMarkerService = {
  getAllMapMarkers: async (): Promise<MapMarker[]> => {
    return await prisma.mapMarker.findMany();
  },

  getMapMarkerById: async (id: string): Promise<MapMarker | null> => {
    return await prisma.mapMarker.findUnique({ where: { id } });
  },

  getMapMarkerByTenantId: async (tenantId: string): Promise<MapMarker | null> => {
    return await prisma.mapMarker.findUnique({ where: { tenantId } });
  },

  getMapMarkerByIcon: async (icon: string): Promise<MapMarker[]> => {
    return await prisma.mapMarker.findMany({ where: { icon } });
  },

  getMapMarkerByLatitude: async (latitude: number): Promise<MapMarker[]> => {
    return await prisma.mapMarker.findMany({ where: { latitude } });
  },

  getMapMarkerByLongitude: async (longitude: number): Promise<MapMarker[]> => {
    return await prisma.mapMarker.findMany({ where: { longitude } });
  },

  getMapMarkerByTooltipDirection: async (tooltipDirection: string): Promise<MapMarker[]> => {
    return await prisma.mapMarker.findMany({ where: { tooltipDirection } });
  },

  createMapMarker: async (
    data: Omit<MapMarker, 'id'>
  ): Promise<MapMarker> => {
    return await prisma.mapMarker.create({ data });
  },

  updateMapMarker: async (
    id: string,
    data: Partial<Omit<MapMarker, 'id'>>
  ): Promise<MapMarker> => {
    return await prisma.mapMarker.update({
      where: { id },
      data,
    });
  },

  deleteMapMarker: async (id: string): Promise<MapMarker> => {
    return await prisma.mapMarker.delete({ where: { id } });
  },
};
