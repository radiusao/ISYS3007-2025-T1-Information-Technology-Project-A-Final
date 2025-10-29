import Joi from 'joi';
import { commonValidators } from '../middleware/validationMiddleware.js';

// Schema for creating a role
export const createRoleSchema = {
  body: Joi.object({
    name: commonValidators.safeString.min(3).max(50).required(),
    description: commonValidators.longString.allow('').optional(),
    permissions: Joi.array().items(Joi.string().uuid()).optional()
  })
};

// Schema for updating a role
export const updateRoleSchema = {
  params: Joi.object({
    id: Joi.string().uuid().required()
  }),
  body: Joi.object({
    name: commonValidators.safeString.min(3).max(50).optional(),
    description: commonValidators.longString.allow('').optional(),
    permissions: Joi.array().items(Joi.string().uuid()).optional()
  })
};

// Schema for assigning a role to a user
export const assignRoleSchema = {
  body: Joi.object({
    userId: Joi.string().uuid().required(),
    roleId: Joi.string().uuid().required()
  })
};

// Schema for removing a role from a user
export const removeRoleSchema = {
  body: Joi.object({
    userId: Joi.string().uuid().required(),
    roleId: Joi.string().uuid().required()
  })
}; 