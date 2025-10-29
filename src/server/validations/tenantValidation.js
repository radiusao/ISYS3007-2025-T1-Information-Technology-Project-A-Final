import Joi from 'joi';
import { commonValidators } from '../middleware/validationMiddleware.js';

// Schema for creating a new tenant
export const createTenantSchema = {
  body: Joi.object({
    tenantName: commonValidators.shortString.required(),
    tenantLogo: commonValidators.url.required(),
    category: commonValidators.shortString.required(),
    location: commonValidators.mediumString.required(),
    businessHours: commonValidators.mediumString.allow(null, ''),
    phone: commonValidators.phone.allow(null, ''),
    website: commonValidators.url.allow(null, ''),
    description: commonValidators.longString.required(),
    backgroundImage: commonValidators.url.required(),
    featured: commonValidators.boolean.default(false),
    url: commonValidators.safeString.max(200).required(),
    isVenue: commonValidators.boolean.default(false)
  })
};

// Schema for updating a tenant
export const updateTenantSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  }),
  body: Joi.object({
    tenantName: commonValidators.shortString,
    tenantLogo: commonValidators.url,
    category: commonValidators.shortString,
    location: commonValidators.mediumString,
    businessHours: commonValidators.mediumString.allow(null, ''),
    phone: commonValidators.phone.allow(null, ''),
    website: commonValidators.url.allow(null, ''),
    description: commonValidators.longString,
    backgroundImage: commonValidators.url,
    featured: commonValidators.boolean,
    url: commonValidators.safeString.max(200),
    isVenue: commonValidators.boolean
  }).min(1) // At least one field must be provided for update
};

// Schema for getting tenant by ID
export const getTenantByIdSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  })
};

// Schema for getting tenant by URL
export const getTenantByUrlSchema = {
  params: Joi.object({
    url: commonValidators.safeString.max(200).required()
  })
};

// Schema for deleting a tenant
export const deleteTenantSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  })
};

// Schema for filtering tenants
export const filterTenantsSchema = {
  query: Joi.object({
    category: commonValidators.shortString,
    featured: commonValidators.boolean,
    isVenue: commonValidators.boolean,
    search: commonValidators.safeString.max(100),
    page: commonValidators.page,
    limit: commonValidators.limit
  })
}; 