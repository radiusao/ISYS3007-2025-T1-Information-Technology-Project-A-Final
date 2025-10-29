import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const mapMarkerService = {
  getAllMapMarkers: async () => {
    return await prisma.mapMarker.findMany();
  },

  getMapMarkerById: async (id) => {
    return await prisma.mapMarker.findUnique({ where: { id } });
  },

  getMapMarkerByTenantId: async (tenantId) => {
    return await prisma.mapMarker.findUnique({ where: { tenantId } });
  },

  getMapMarkerByIcon: async (icon) => {
    return await prisma.mapMarker.findMany({ where: { icon } });
  },

  getMapMarkerByLatitude: async (latitude) => {
    return await prisma.mapMarker.findMany({ where: { latitude } });
  },

  getMapMarkerByLongitude: async (longitude) => {
    return await prisma.mapMarker.findMany({ where: { longitude } });
  },

  getMapMarkerByTooltipDirection: async (tooltipDirection) => {
    return await prisma.mapMarker.findMany({ where: { tooltipDirection } });
  },

  createMapMarker: async (data) => {
    return await prisma.mapMarker.create({ data });
  },

  updateMapMarker: async (id, data) => {
    return await prisma.mapMarker.update({
      where: { id },
      data,
    });
  },

  deleteMapMarker: async (id) => {
    return await prisma.mapMarker.delete({ where: { id } });
  },
};
