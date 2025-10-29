import { PrismaClient, Tenant } from '@prisma/client';

const prisma = new PrismaClient();

const requiredTenantFields = [
  'tenantName', 'category', 'location',
  'website', 'description', 'tenantLogo', 'backgroundImage', 'url'
];

export const tenantService = {
  getAllTenants: async (category?: string, searchTerm?: string): Promise<Tenant[]> => {
    if (searchTerm) {
      return prisma.tenant.findMany({
        where: {
          OR: [
            { tenantName: { contains: searchTerm, mode: 'insensitive' } },
            { description: { contains: searchTerm, mode: 'insensitive' } }
          ]
        },
        orderBy: { createdAt: 'desc' },
        include: { mapMarker: true }
      });
    } else if (category && category !== 'all') {
      return prisma.tenant.findMany({
        where: { category },
        orderBy: { createdAt: 'desc' },
        include: { mapMarker: true }
      });
    } else {
      return prisma.tenant.findMany({
        orderBy: { createdAt: 'desc' },
        include: { mapMarker: true }
      });
    }
  },

  getFeaturedTenants: async (): Promise<Tenant[]> => {
    return await prisma.tenant.findMany({
      where: { featured: true },
      include: {
        mapMarker: true
      }
    });
  },

  getTenantById: async (id: string): Promise<Tenant | null> => {
    return prisma.tenant.findUnique({
      where: { id },
      include: { mapMarker: true }
    });
  },

  getTenantByUrl: async (url: string): Promise<Tenant | null> => {
    // Try multiple formats to handle URL inconsistencies
    const possibleUrls = [
      url,
      `/makers/${url}`,
      url.startsWith('/makers/') ? url : `/makers/${url}`,
      url.startsWith('/') ? url : `/${url}`
    ];
    return prisma.tenant.findFirst({
      where: { OR: possibleUrls.map(u => ({ url: u })) },
      include: { mapMarker: true }
    });
  },

  createTenant: async (data: any): Promise<Tenant> => {
    const { mapMarker, ...tenantData } = data;

    // Check for required fields
    const missingFields = requiredTenantFields.filter(field => !tenantData[field]);
    if (missingFields.length > 0) {
      throw new Error(`Required tenant fields are missing: ${missingFields.join(', ')}`);
    }

    // Check if URL is already taken
    const existingTenant = await prisma.tenant.findFirst({
      where: { url: tenantData.url }
    });
    if (existingTenant) {
      throw new Error('URL slug is already taken');
    }

    // Create tenant with nested mapMarker
    return prisma.tenant.create({
      data: {
        ...tenantData,
        mapMarker: {
          create: {
            icon: mapMarker?.icon || 'farmhouse',
            latitude: mapMarker?.latitude || -28.635784,
            longitude: mapMarker?.longitude || 153.553559,
            tooltipDirection: mapMarker?.tooltipDirection || 'bottom',
            active: mapMarker?.active !== undefined ? mapMarker.active : true
          }
        }
      },
      include: { mapMarker: true }
    });
  },

  updateTenant: async (id: string, data: any): Promise<Tenant> => {
    const { mapMarker, ...tenantData } = data;

    // Check if tenant exists
    const tenant = await prisma.tenant.findUnique({
      where: { id },
      include: { mapMarker: true }
    });
    if (!tenant) {
      throw new Error('Tenant not found');
    }

    // Check for required fields
    const missingFields = requiredTenantFields.filter(field => !tenantData[field]);
    if (missingFields.length > 0) {
      throw new Error(`Required tenant fields are missing: ${missingFields.join(', ')}`);
    }

    // Check if URL is already taken by another tenant
    if (tenantData.url !== tenant.url) {
      const existingTenant = await prisma.tenant.findFirst({
        where: {
          url: tenantData.url,
          id: { not: id }
        }
      });
      if (existingTenant) {
        throw new Error('URL slug is already taken');
      }
    }

    // Update tenant and nested mapMarker
    return prisma.tenant.update({
      where: { id },
      data: {
        ...tenantData,
        mapMarker: tenant.mapMarker
          ? {
              update: {
                icon: mapMarker?.icon || 'farmhouse',
                latitude: mapMarker?.latitude || -28.635784,
                longitude: mapMarker?.longitude || 153.553559,
                tooltipDirection: mapMarker?.tooltipDirection || 'bottom',
                active: mapMarker?.active !== undefined ? mapMarker.active : true
              }
            }
          : {
              create: {
                icon: mapMarker?.icon || 'farmhouse',
                latitude: mapMarker?.latitude || -28.635784,
                longitude: mapMarker?.longitude || 153.553559,
                tooltipDirection: mapMarker?.tooltipDirection || 'bottom',
                active: mapMarker?.active !== undefined ? mapMarker.active : true
              }
            }
      },
      include: { mapMarker: true }
    });
  },

  deleteTenant: async (id: string): Promise<Tenant> => {
    return prisma.tenant.delete({
      where: { id }
    });
  },

  getTenantsByCategory: async (category: string): Promise<Tenant[]> => {
    return await prisma.tenant.findMany({
      where: { category },
      include: {
        mapMarker: true
      }
    });
  },

  searchTenants: async (searchTerm: string): Promise<Tenant[]> => {
    return await prisma.tenant.findMany({
      where: {
        OR: [
          { tenantName: { contains: searchTerm, mode: 'insensitive' } },
          { description: { contains: searchTerm, mode: 'insensitive' } }
        ]
      }
    });
  }
};
