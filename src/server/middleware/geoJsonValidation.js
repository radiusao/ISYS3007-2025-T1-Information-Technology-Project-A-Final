// src/server/validations/geoJsonValidation.js - Create new validation for label properties
import Joi from 'joi';
import { commonValidators } from '../middleware/validationMiddleware.js';

const geoJsonFeatureSchema = Joi.object({
  type: Joi.string().valid('Feature').required(),
  geometry: Joi.object({
    type: Joi.string().valid('Point', 'LineString', 'Polygon', 'MultiPoint', 'MultiLineString', 'MultiPolygon').required(),
    coordinates: Joi.array().required()
  }).required(),
  properties: Joi.object({
    // Existing properties...
    name: commonValidators.shortString.required(),
    description: commonValidators.longString.allow('').optional(),
    type: Joi.string().valid('boundary', 'route', 'area', 'point').default('boundary'),
    
    // Style properties
    fillColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).optional(),
    fillOpacity: Joi.number().min(0).max(1).default(0.4),
    weight: Joi.number().min(1).max(10).default(2),
    dashArray: Joi.string().optional(),
    
    // Label properties
    showLabel: commonValidators.boolean.default(true),
    labelText: commonValidators.shortString.allow('').optional(),
    labelSize: Joi.string().valid('small', 'medium', 'large').default('medium'),
    labelColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).default('#000000'),
    minZoomLabel: Joi.number().min(10).max(22).default(19),
    useCustomPosition: commonValidators.boolean.default(false),
    labelLatitude: commonValidators.latitude.allow(null).optional(),
    labelLongitude: commonValidators.longitude.allow(null).optional(),
    
    // Route properties
    isRoute: commonValidators.boolean.default(false),
    routeType: commonValidators.shortString.allow('').optional(),
    waypoints: Joi.array().items(Joi.object({
      name: commonValidators.shortString.required()
    })).optional(),
    
    // NEW: Maker page properties
    hasMakerPage: commonValidators.boolean.default(false),
    makerPageData: Joi.when('hasMakerPage', {
      is: true,
      then: Joi.object({
        tenantLogo: commonValidators.url.required(),
        category: commonValidators.shortString.required(),
        location: commonValidators.mediumString.required(),
        businessHours: commonValidators.mediumString.allow('').optional(),
        phone: commonValidators.phone.allow('').optional(),
        website: commonValidators.url.allow('').optional(),
        backgroundImage: commonValidators.url.required(),
        featured: commonValidators.boolean.default(false),
        url: commonValidators.safeString.max(200).required(),
      }).required(),
      otherwise: Joi.optional()
    })
  }).required()
});

export const createGeoJsonSchema = {
  body: Joi.object({
    name: commonValidators.shortString.required(),
    data: Joi.object({
      type: Joi.string().valid('FeatureCollection').required(),
      features: Joi.array().items(geoJsonFeatureSchema).required()
    }).required()
  })
};

export const updateGeoJsonSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  }),
  body: Joi.object({
    name: commonValidators.shortString,
    data: Joi.object({
      type: Joi.string().valid('FeatureCollection'),
      features: Joi.array().items(geoJsonFeatureSchema)
    })
  }).min(1)
};