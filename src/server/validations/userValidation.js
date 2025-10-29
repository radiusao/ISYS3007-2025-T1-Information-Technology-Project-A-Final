import Joi from 'joi';
import { commonValidators } from '../middleware/validationMiddleware.js';

// Schema for user registration
export const registerUserSchema = {
  body: Joi.object({
    username: commonValidators.safeString.min(3).max(30).alphanum().required(),
    password: Joi.string().min(8).max(128).required()
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 'password complexity'),
    name: commonValidators.shortString.required(),
    email: commonValidators.email.required(),
    role: Joi.string().valid('editor', 'admin').default('editor')
  })
};

// Schema for user login
export const loginUserSchema = {
  body: Joi.object({
    username: commonValidators.safeString.required(),
    password: Joi.string().required()
  })
};

// Schema for updating user profile
export const updateUserSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  }),
  body: Joi.object({
    name: commonValidators.shortString,
    email: commonValidators.email,
    role: Joi.string().valid('editor', 'admin')
  }).min(1) // At least one field must be provided for update
};

// Schema for changing password
export const changePasswordSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  }),
  body: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(8).max(128).required()
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 'password complexity'),
    confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required()
      .messages({ 'any.only': 'Passwords do not match' })
  })
};

// Schema for getting user by ID
export const getUserByIdSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  })
};

// Schema for deleting a user
export const deleteUserSchema = {
  params: Joi.object({
    id: commonValidators.uuid.required()
  })
};

// Schema for filtering users (admin only)
export const filterUsersSchema = {
  query: Joi.object({
    role: Joi.string().valid('editor', 'admin'),
    search: commonValidators.safeString.max(100),
    page: commonValidators.page,
    limit: commonValidators.limit,
    sortBy: Joi.string().valid('username', 'name', 'email', 'role', 'lastLogin', 'createdAt').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc')
  })
};

// Schema for password reset request
export const passwordResetRequestSchema = {
  body: Joi.object({
    email: commonValidators.email.required()
  })
};

// Schema for password reset
export const passwordResetSchema = {
  body: Joi.object({
    token: Joi.string().required(),
    newPassword: Joi.string().min(8).max(128).required()
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 'password complexity')
  })
}; 