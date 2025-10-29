import Joi from 'joi';
import { commonValidators } from '../middleware/validationMiddleware.js';

// Schema for creating a new tour
export const createTourSchema = {
  body: Joi.object({
    title: commonValidators.shortString.required(),
    duration: commonValidators.shortString.required(),
    price: commonValidators.safeString.max(50).required(),
    time: commonValidators.shortString.required(),
    maxParticipants: commonValidators.positiveInt.required(),
    ageRequirement: commonValidators.shortString.required(),
    special: commonValidators.boolean.default(false),
    featuredTour: commonValidators.boolean.default(false),
    backgroundImage: commonValidators.url.required(),
    description: commonValidators.longString.required(),
    url: commonValidators.safeString.max(200).required(),
    startMarker: commonValidators.safeString.max(100).allow(null, ''),
    bookingSite: commonValidators.url.allow(null, '')
  })
};

// Schema for updating a tour
export const updateTourSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  }),
  body: Joi.object({
    title: commonValidators.shortString,
    duration: commonValidators.shortString,
    price: commonValidators.safeString.max(50),
    time: commonValidators.shortString,
    maxParticipants: commonValidators.positiveInt,
    ageRequirement: commonValidators.shortString,
    special: commonValidators.boolean,
    featuredTour: commonValidators.boolean,
    backgroundImage: commonValidators.url,
    description: commonValidators.longString,
    url: commonValidators.safeString.max(200),
    startMarker: commonValidators.safeString.max(100).allow(null, ''),
    bookingSite: commonValidators.url.allow(null, '')
  }).min(1) // At least one field must be provided for update
};

// Schema for getting tour by ID
export const getTourByIdSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  })
};

// Schema for getting tour by URL
export const getTourByUrlSchema = {
  params: Joi.object({
    url: commonValidators.safeString.max(200).required()
  })
};

// Schema for deleting a tour
export const deleteTourSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  })
};

// Schema for filtering tours
export const filterToursSchema = {
  query: Joi.object({
    special: commonValidators.boolean,
    featuredTour: commonValidators.boolean,
    maxPrice: commonValidators.price,
    minParticipants: commonValidators.positiveInt,
    search: commonValidators.safeString.max(100),
    page: commonValidators.page,
    limit: commonValidators.limit,
    sortBy: Joi.string().valid('title', 'price', 'maxParticipants', 'createdAt').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc')
  })
}; 