import Joi from 'joi';
import { commonValidators } from '../middleware/validationMiddleware.js';

// Schema for creating a new event
export const createEventSchema = {
  body: Joi.object({
    title: commonValidators.shortString.required(),
    date: commonValidators.safeString.required(),
    hourStart: commonValidators.time.required(),
    hourEnd: commonValidators.time.required(),
    emoji: commonValidators.safeString.max(10).required(),
    img: commonValidators.url.required(),
    url: commonValidators.safeString.max(200).required(),
    category: commonValidators.shortString.required(),
    description: commonValidators.longString.required(),
    ticketsAvailable: commonValidators.boolean.default(true),
    price: commonValidators.safeString.max(50).required(),
    bookingSite: commonValidators.url.allow(null, ''),
    location: commonValidators.mediumString.allow(null, '')
  })
};

// Schema for updating an event
export const updateEventSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  }),
  body: Joi.object({
    title: commonValidators.shortString,
    date: commonValidators.safeString,
    hourStart: commonValidators.time,
    hourEnd: commonValidators.time,
    emoji: commonValidators.safeString.max(10),
    img: commonValidators.url,
    url: commonValidators.safeString.max(200),
    category: commonValidators.shortString,
    description: commonValidators.longString,
    ticketsAvailable: commonValidators.boolean,
    price: commonValidators.safeString.max(50),
    bookingSite: commonValidators.url.allow(null, ''),
    location: commonValidators.mediumString.allow(null, '')
  }).min(1) // At least one field must be provided for update
};

// Schema for getting event by ID
export const getEventByIdSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  })
};

// Schema for getting event by URL
export const getEventByUrlSchema = {
  params: Joi.object({
    url: commonValidators.safeString.max(200).required()
  })
};

// Schema for deleting an event
export const deleteEventSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  })
};

// Schema for filtering events
export const filterEventsSchema = {
  query: Joi.object({
    category: commonValidators.shortString,
    date: commonValidators.safeString,
    dateFrom: commonValidators.safeString,
    dateTo: commonValidators.safeString,
    ticketsAvailable: commonValidators.boolean,
    search: commonValidators.safeString.max(100),
    page: commonValidators.page,
    limit: commonValidators.limit,
    sortBy: Joi.string().valid('date', 'title', 'price', 'createdAt').default('date'),
    sortOrder: Joi.string().valid('asc', 'desc').default('asc')
  })
}; 