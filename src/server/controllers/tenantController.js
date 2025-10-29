import { tenantService } from '../services/tenantService.js';

export const tenantController = {
  getAllTenants: async (req, res) => {
    try {
      const category = req.query.category;
      const searchTerm = req.query.search;
      const tenants = await tenantService.getAllTenants(category, searchTerm);
      res.status(200).json(tenants);
    } catch (error) {
      console.error('Error fetching tenants:', error);
      res.status(500).json({ message: 'Error fetching tenants', error: error.message });
    }
  },

  getFeaturedTenants: async (_req, res) => {
    try {
      const tenants = await tenantService.getFeaturedTenants();
      res.status(200).json(tenants);
    } catch (error) {
      console.error('Error fetching featured tenants:', error);
      res.status(500).json({ message: 'Error fetching featured tenants', error: error.message });
    }
  },

  getTenantById: async (req, res) => {
    try {
      const { id } = req.params;
      const tenant = await tenantService.getTenantById(id);
      if (!tenant) {
        return res.status(404).json({ message: 'Tenant not found' });
      }
      res.status(200).json(tenant);
    } catch (error) {
      console.error('Error fetching tenant by ID:', error);
      res.status(500).json({ message: 'Error fetching tenant', error: error.message });
    }
  },

  getTenantByUrl: async (req, res) => {
    try {
      const { url } = req.params;
      const tenant = await tenantService.getTenantByUrl(url);
      if (!tenant) {
        return res.status(404).json({ message: 'Tenant not found' });
      }
      res.status(200).json(tenant);
    } catch (error) {
      console.error('Error fetching tenant by URL:', error);
      res.status(500).json({ message: 'Error fetching tenant', error: error.message });
    }
  },

  createTenant: async (req, res) => {
    try {
      const tenant = await tenantService.createTenant(req.body);
      res.status(201).json(tenant);
    } catch (error) {
      console.error('Error creating tenant:', error);
      res.status(400).json({ message: error.message });
    }
  },

  updateTenant: async (req, res) => {
    try {
      const { id } = req.params;
      const tenant = await tenantService.updateTenant(id, req.body);
      res.status(200).json(tenant);
    } catch (error) {
      console.error('Error updating tenant:', error);
      res.status(400).json({ message: error.message });
    }
  },

  deleteTenant: async (req, res) => {
    try {
      const { id } = req.params;
      const tenant = await tenantService.deleteTenant(id);
      res.status(200).json(tenant);
    } catch (error) {
      console.error('Error deleting tenant:', error);
      res.status(500).json({ message: 'Error deleting tenant', error: error.message });
    }
  }
};
