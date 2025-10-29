import Joi from 'joi';
import { commonValidators } from '../middleware/validationMiddleware.js';

// Schema for creating a new map marker
export const createMapMarkerSchema = {
  body: Joi.object({
    tenantId: commonValidators.uuid.required(),
    icon: commonValidators.safeString.max(100).default(''),
    latitude: commonValidators.latitude.allow(null).default(-28.635784),
    longitude: commonValidators.longitude.allow(null).default(153.553559),
    tooltipDirection: Joi.string().valid('top', 'bottom', 'left', 'right', 'center', 'auto').default('bottom'),
    active: commonValidators.boolean.default(false)
  })
};

// Schema for updating a map marker
export const updateMapMarkerSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  }),
  body: Joi.object({
    tenantId: commonValidators.uuid,
    icon: commonValidators.safeString.max(100),
    latitude: commonValidators.latitude.allow(null),
    longitude: commonValidators.longitude.allow(null),
    tooltipDirection: Joi.string().valid('top', 'bottom', 'left', 'right', 'center', 'auto'),
    active: commonValidators.boolean
  }).min(1) // At least one field must be provided for update
};

// Schema for getting map marker by ID
export const getMapMarkerByIdSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  })
};

// Schema for getting map marker by tenant ID
export const getMapMarkerByTenantIdSchema = {
  params: Joi.object({
    tenantid: commonValidators.uuid.required()
  })
};

// Schema for getting map markers by icon
export const getMapMarkerByIconSchema = {
  params: Joi.object({
    icon: commonValidators.safeString.max(100).required()
  })
};

// Schema for getting map markers by latitude
export const getMapMarkerByLatitudeSchema = {
  params: Joi.object({
    latitude: Joi.number().min(-90).max(90).required()
  })
};

// Schema for getting map markers by longitude
export const getMapMarkerByLongitudeSchema = {
  params: Joi.object({
    longitude: Joi.number().min(-180).max(180).required()
  })
};

// Schema for getting map markers by tooltip direction
export const getMapMarkerByTooltipDirectionSchema = {
  params: Joi.object({
    tooltipdirection: Joi.string().valid('top', 'bottom', 'left', 'right', 'center', 'auto').required()
  })
};

// Schema for deleting a map marker
export const deleteMapMarkerSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  })
};

// Schema for file upload
export const uploadIconSchema = {
  // File validation will be handled by multer
  // This is for any additional fields that might come with the upload
  body: Joi.object({
    // Add any additional fields if needed
  }).unknown(true) // Allow file fields from multer
};

// Schema for pagination (if needed in the future)
export const paginationSchema = {
  query: Joi.object({
    page: commonValidators.page,
    limit: commonValidators.limit,
    sortBy: Joi.string().valid('createdAt', 'tenantId', 'active').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc')
  })
}; 