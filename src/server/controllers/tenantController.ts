import { Request, Response } from 'express';
import { tenantService } from '../services/tenantService';
import type { Tenant } from '@prisma/client';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const tenantController = {
  getAllTenants: async (req: Request, res: Response): Promise<void> => {
    try {
      const category = req.query.category as string | undefined;
      const searchTerm = req.query.search as string | undefined;
      const tenants = await tenantService.getAllTenants(category, searchTerm);
      res.status(200).json(tenants);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching tenants', error: (error as Error).message });
    }
  },

  getFeaturedTenants: async (_req: Request, res: Response): Promise<void> => {
    try {
      const tenants = await tenantService.getFeaturedTenants();
      res.status(200).json(tenants);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching featured tenants', error: (error as Error).message });
    }
  },

  getTenantById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const tenant = await tenantService.getTenantById(id);
      if (!tenant) {
        res.status(404).json({ message: 'Tenant not found' });
        return;
      }
      res.status(200).json(tenant);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching tenant', error: (error as Error).message });
    }
  },

  getTenantByUrl: async (req: Request, res: Response): Promise<void> => {
    try {
      const { url } = req.params;
      const tenant = await tenantService.getTenantByUrl(url);
      if (!tenant) {
        res.status(404).json({ message: 'Tenant not found' });
        return;
      }
      res.status(200).json(tenant);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching tenant', error: (error as Error).message });
    }
  },

  createTenant: async (req: Request, res: Response): Promise<void> => {
    try {
      const tenant = await tenantService.createTenant(req.body);
      res.status(201).json(tenant);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  },

  updateTenant: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const tenant = await tenantService.updateTenant(id, req.body);
      res.status(200).json(tenant);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  },

  deleteTenant: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const tenant = await tenantService.deleteTenant(id);
      res.status(200).json(tenant);
    } catch (error) {
      res.status(500).json({ message: 'Error deleting tenant', error: (error as Error).message });
    }
  }
};
