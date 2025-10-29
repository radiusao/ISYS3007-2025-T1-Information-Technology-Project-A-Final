import express from 'express';
import { userController } from '../controllers/userController.js';
import { requireAuth, requireRole, requirePermission } from '../middleware/authMiddleware.js';
import { 
  strictRateLimit, 
  loginSlowDown, 
  adminRateLimit,
  createRateLimit 
} from '../middleware/rateLimitMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { sanitizeMiddleware } from '../utils/sanitizer.js';
import * as userValidation from '../validations/userValidation.js';

const router = express.Router();

// Apply sanitization middleware to all routes
router.use(sanitizeMiddleware);

// Auth routes - Apply strict rate limiting and slow down for login
router.post('/login', strictRateLimit, loginSlowDown, validate(userValidation.loginUserSchema), userController.login);
router.get('/current', requireAuth, userController.getCurrentUser);

// Password reset routes - Apply strict rate limiting
router.post('/password-reset-request', strictRateLimit, validate(userValidation.passwordResetRequestSchema), userController.requestPasswordReset);
router.post('/password-reset', strictRateLimit, validate(userValidation.passwordResetSchema), userController.resetPassword);

// Password change route - Requires authentication
router.put('/:id/change-password', requireAuth, strictRateLimit, validate(userValidation.changePasswordSchema), userController.changePassword);

// User management routes - Requires specific permissions with admin rate limits
router.get('/', requireAuth, requirePermission('users', 'read'), adminRateLimit, validate(userValidation.filterUsersSchema), userController.getAllUsers);
router.post('/', requireAuth, requirePermission('users', 'create'), adminRateLimit, createRateLimit, validate(userValidation.registerUserSchema), userController.createUser);
router.put('/:id', requireAuth, requirePermission('users', 'update'), adminRateLimit, validate(userValidation.updateUserSchema), userController.updateUser);
router.delete('/:id', requireAuth, requirePermission('users', 'delete'), adminRateLimit, validate(userValidation.deleteUserSchema), userController.deleteUser);

export default router;
