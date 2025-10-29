import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { 
  hashPassword, 
  verifyPassword, 
  generateResetToken,
  getResetTokenExpiry,
  shouldLockAccount,
  getLockoutEndTime,
  isAccountLocked,
  validatePasswordComplexity,
  passwordNeedsRotation
} from '../utils/passwordUtils.js';

const prisma = new PrismaClient();

// JWT configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-change-in-production';
const ACCESS_TOKEN_EXPIRES_IN = '15m';
const REFRESH_TOKEN_EXPIRES_IN = '7d';

// Generate JWT access token
function generateAccessToken(user) {
  const payload = {
    sub: user.id,
    username: user.username,
    role: user.role,
    type: 'access'
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    algorithm: 'HS256'
  });
}

// Generate JWT refresh token
function generateRefreshToken(user) {
  const payload = {
    sub: user.id,
    type: 'refresh'
  };

  return jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES_IN,
    algorithm: 'HS256'
  });
}

export const userController = {
  // Login user
  login: async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
      }
      
      // Find the user
      const user = await prisma.user.findUnique({
        where: { username }
      });
      
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      
      // Check if account is locked
      if (isAccountLocked(user.lockedUntil)) {
        const lockoutMinutes = Math.ceil((new Date(user.lockedUntil) - new Date()) / 60000);
        return res.status(423).json({ 
          message: `Account is locked. Please try again in ${lockoutMinutes} minutes.`,
          lockedUntil: user.lockedUntil
        });
      }
      
      // Verify password
      const isValidPassword = await verifyPassword(password, user.password);
      
      if (!isValidPassword) {
        // Increment failed login attempts
        const failedAttempts = user.failedLoginAttempts + 1;
        const updateData = {
          failedLoginAttempts: failedAttempts,
          lastFailedLogin: new Date()
        };
        
        // Lock account if too many failed attempts
        if (shouldLockAccount(failedAttempts)) {
          updateData.lockedUntil = getLockoutEndTime();
        }
        
        await prisma.user.update({
          where: { id: user.id },
          data: updateData
        });
        
        if (shouldLockAccount(failedAttempts)) {
          return res.status(423).json({ 
            message: 'Account has been locked due to too many failed login attempts. Please try again later.',
            lockedUntil: updateData.lockedUntil
          });
        }
        
        return res.status(401).json({ 
          message: 'Invalid credentials',
          remainingAttempts: 5 - failedAttempts
        });
      }
      
      // Check if admin password needs rotation
      if (user.role === 'admin' && passwordNeedsRotation(user.passwordChangedAt)) {
        return res.status(403).json({
          message: 'Password rotation required. Please change your password.',
          requiresPasswordChange: true
        });
      }
      
      // Successful login - reset failed attempts and update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { 
          lastLogin: new Date(),
          failedLoginAttempts: 0,
          lastFailedLogin: null
        }
      });
      
      // Generate JWT tokens
      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);
      
      // Return user info and tokens (excluding sensitive fields)
      const { 
        password: _, 
        resetToken: __,
        resetTokenExpiry: ___,
        failedLoginAttempts: ____,
        lockedUntil: _____,
        lastFailedLogin: ______,
        ...userWithoutSensitiveData 
      } = user;
      
      res.status(200).json({
        message: 'Login successful',
        user: userWithoutSensitiveData,
        accessToken,
        refreshToken,
        expiresIn: ACCESS_TOKEN_EXPIRES_IN
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Server error during login' });
    }
  },
  
  // Get all users (admin only)
  getAllUsers: async (req, res) => {
    try {
      // Check if user is authenticated and has admin role
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admin role required.' });
      }
      
      const users = await prisma.user.findMany({
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true,
          passwordChangedAt: true,
          failedLoginAttempts: true,
          lockedUntil: true
        },
        include: {
          userRoles: {
            include: {
              role: {
                include: {
                  permissions: {
                    include: {
                      permission: true
                    }
                  }
                }
              }
            }
          }
        }
      });
      
      res.status(200).json(users);
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ message: 'Error fetching users' });
    }
  },
  
  // Get current user info
  getCurrentUser: async (req, res) => {
    try {
      // Check if user is authenticated (set by authMiddleware)
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      // Fetch full user details from database
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true,
          passwordChangedAt: true
        },
        include: {
          userRoles: {
            include: {
              role: {
                include: {
                  permissions: {
                    include: {
                      permission: true
                    }
                  }
                }
              }
            }
          }
        }
      });
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check if password rotation is needed for admins
      const requiresPasswordChange = user.role === 'admin' && passwordNeedsRotation(user.passwordChangedAt);
      
      // Get user permissions
      const permissions = [];
      for (const userRole of user.userRoles) {
        for (const rolePermission of userRole.role.permissions) {
          const p = rolePermission.permission;
          permissions.push(`${p.resource}.${p.action}`);
        }
      }
      
      res.status(200).json({ 
        message: 'User is authenticated',
        isAuthenticated: true,
        user,
        permissions: [...new Set(permissions)], // Remove duplicates
        requiresPasswordChange
      });
    } catch (error) {
      console.error('Error getting current user:', error);
      res.status(500).json({ message: 'Server error' });
    }
  },
  
  // Create new user (admin only)
  createUser: async (req, res) => {
    try {
      // Check if user is authenticated and has admin role
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admin role required.' });
      }
      
      const { username, password, name, email, role } = req.body;
      
      // Validate password complexity
      const passwordValidation = validatePasswordComplexity(password);
      if (!passwordValidation.valid) {
        return res.status(400).json({ 
          message: 'Password does not meet complexity requirements',
          errors: passwordValidation.errors
        });
      }
      
      // Check if user already exists
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [
            { username },
            { email }
          ]
        }
      });
      
      if (existingUser) {
        return res.status(400).json({ message: 'Username or email already in use' });
      }
      
      // Hash password with bcrypt
      const hashedPassword = await hashPassword(password);
      
      const newUser = await prisma.user.create({
        data: {
          username,
          password: hashedPassword,
          name,
          email,
          role: role || 'editor',
          passwordChangedAt: new Date()
        },
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          updatedAt: true
        }
      });
      
      res.status(201).json(newUser);
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({ message: 'Error creating user' });
    }
  },
  
  // Update user
  updateUser: async (req, res) => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      const { id } = req.params;
      const { name, email, role, password } = req.body;
      
      // Users can only update their own profile unless they're admin
      if (req.user.id !== id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied' });
      }
      
      // Only admins can change roles
      if (role && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Only admins can change user roles' });
      }
      
      // Create update object
      const updateData = {};
      if (name) updateData.name = name;
      if (email) updateData.email = email;
      if (role && req.user.role === 'admin') updateData.role = role;
      
      // Handle password update
      if (password) {
        // Validate password complexity
        const passwordValidation = validatePasswordComplexity(password);
        if (!passwordValidation.valid) {
          return res.status(400).json({ 
            message: 'Password does not meet complexity requirements',
            errors: passwordValidation.errors
          });
        }
        
        updateData.password = await hashPassword(password);
        updateData.passwordChangedAt = new Date();
      }
      
      // Update user
      const updatedUser = await prisma.user.update({
        where: { id },
        data: updateData,
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true
        }
      });
      
      res.status(200).json(updatedUser);
    } catch (error) {
      console.error('Error updating user:', error);
      res.status(500).json({ message: 'Error updating user' });
    }
  },
  
  // Delete user
  deleteUser: async (req, res) => {
    try {
      // Check if user is authenticated and has admin role
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admin role required.' });
      }
      
      const { id } = req.params;
      
      // Prevent admin from deleting themselves
      if (req.user.id === id) {
        return res.status(400).json({ message: 'Cannot delete your own account' });
      }
      
      await prisma.user.delete({
        where: { id }
      });
      
      res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ message: 'Error deleting user' });
    }
  },
  
  // Request password reset
  requestPasswordReset: async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: 'Email is required' });
      }
      
      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email }
      });
      
      // Don't reveal if email exists or not for security
      if (!user) {
        return res.status(200).json({ 
          message: 'If the email exists in our system, a password reset link has been sent.' 
        });
      }
      
      // Generate reset token
      const resetToken = generateResetToken();
      const resetTokenExpiry = getResetTokenExpiry();
      
      // Save token to database
      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetToken,
          resetTokenExpiry
        }
      });
      
      // In a real application, you would send an email here
      // For now, we'll just log the token (remove this in production!)
      console.log(`Password reset token for ${email}: ${resetToken}`);
      
      res.status(200).json({ 
        message: 'If the email exists in our system, a password reset link has been sent.' 
      });
    } catch (error) {
      console.error('Password reset request error:', error);
      res.status(500).json({ message: 'Error processing password reset request' });
    }
  },
  
  // Reset password with token
  resetPassword: async (req, res) => {
    try {
      const { token, newPassword } = req.body;
      
      if (!token || !newPassword) {
        return res.status(400).json({ message: 'Token and new password are required' });
      }
      
      // Validate password complexity
      const passwordValidation = validatePasswordComplexity(newPassword);
      if (!passwordValidation.valid) {
        return res.status(400).json({ 
          message: 'Password does not meet complexity requirements',
          errors: passwordValidation.errors
        });
      }
      
      // Find user with valid token
      const user = await prisma.user.findFirst({
        where: {
          resetToken: token,
          resetTokenExpiry: {
            gt: new Date()
          }
        }
      });
      
      if (!user) {
        return res.status(400).json({ message: 'Invalid or expired reset token' });
      }
      
      // Hash new password
      const hashedPassword = await hashPassword(newPassword);
      
      // Update password and clear reset token
      await prisma.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword,
          passwordChangedAt: new Date(),
          resetToken: null,
          resetTokenExpiry: null,
          failedLoginAttempts: 0,
          lockedUntil: null
        }
      });
      
      res.status(200).json({ message: 'Password has been reset successfully' });
    } catch (error) {
      console.error('Password reset error:', error);
      res.status(500).json({ message: 'Error resetting password' });
    }
  },
  
  // Change password (for logged-in users)
  changePassword: async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      const { id } = req.params;
      const { currentPassword, newPassword } = req.body;
      
      // Users can only change their own password
      if (req.user.id !== id) {
        return res.status(403).json({ message: 'You can only change your own password' });
      }
      
      // Validate new password complexity
      const passwordValidation = validatePasswordComplexity(newPassword);
      if (!passwordValidation.valid) {
        return res.status(400).json({ 
          message: 'Password does not meet complexity requirements',
          errors: passwordValidation.errors
        });
      }
      
      // Get user from database
      const user = await prisma.user.findUnique({
        where: { id }
      });
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Verify current password
      const isValidPassword = await verifyPassword(currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Current password is incorrect' });
      }
      
      // Hash new password
      const hashedPassword = await hashPassword(newPassword);
      
      // Update password
      await prisma.user.update({
        where: { id },
        data: {
          password: hashedPassword,
          passwordChangedAt: new Date()
        }
      });
      
      res.status(200).json({ message: 'Password changed successfully' });
    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({ message: 'Error changing password' });
    }
  }
};

