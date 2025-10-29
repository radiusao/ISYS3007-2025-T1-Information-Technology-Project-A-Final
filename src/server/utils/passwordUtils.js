import bcrypt from 'bcrypt';
import crypto from 'crypto';

// Configuration
const SALT_ROUNDS = 12; // Recommended for bcrypt
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 30;
const RESET_TOKEN_EXPIRY_HOURS = 1;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;

/**
 * Hash a password using bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} - Hashed password
 */
export async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verify a password against a hash
 * @param {string} password - Plain text password
 * @param {string} hash - Hashed password
 * @returns {Promise<boolean>} - True if password matches
 */
export async function verifyPassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

/**
 * Generate a secure random token for password reset
 * @returns {string} - Random token
 */
export function generateResetToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Calculate reset token expiry time
 * @returns {Date} - Expiry date/time
 */
export function getResetTokenExpiry() {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + RESET_TOKEN_EXPIRY_HOURS);
  return expiry;
}

/**
 * Check if an account should be locked due to failed login attempts
 * @param {number} failedAttempts - Number of failed login attempts
 * @returns {boolean} - True if account should be locked
 */
export function shouldLockAccount(failedAttempts) {
  return failedAttempts >= MAX_LOGIN_ATTEMPTS;
}

/**
 * Calculate lockout end time
 * @returns {Date} - Lockout end date/time
 */
export function getLockoutEndTime() {
  const lockoutEnd = new Date();
  lockoutEnd.setMinutes(lockoutEnd.getMinutes() + LOCKOUT_DURATION_MINUTES);
  return lockoutEnd;
}

/**
 * Check if account is currently locked
 * @param {Date|null} lockedUntil - Lockout end time
 * @returns {boolean} - True if account is locked
 */
export function isAccountLocked(lockedUntil) {
  if (!lockedUntil) return false;
  return new Date() < new Date(lockedUntil);
}

/**
 * Validate password complexity
 * @param {string} password - Password to validate
 * @returns {{valid: boolean, errors: string[]}} - Validation result
 */
export function validatePasswordComplexity(password) {
  const errors = [];
  
  if (!password || password.length < PASSWORD_MIN_LENGTH) {
    errors.push(`Password must be at least ${PASSWORD_MIN_LENGTH} characters long`);
  }
  
  if (password.length > PASSWORD_MAX_LENGTH) {
    errors.push(`Password must not exceed ${PASSWORD_MAX_LENGTH} characters`);
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[@$!%*?&]/.test(password)) {
    errors.push('Password must contain at least one special character (@$!%*?&)');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Check if password needs to be changed (e.g., for admin rotation policy)
 * @param {Date|null} passwordChangedAt - Last password change date
 * @param {number} maxAgeDays - Maximum password age in days
 * @returns {boolean} - True if password needs to be changed
 */
export function passwordNeedsRotation(passwordChangedAt, maxAgeDays = 90) {
  if (!passwordChangedAt) return true; // No record of password change
  
  const daysSinceChange = Math.floor(
    (new Date() - new Date(passwordChangedAt)) / (1000 * 60 * 60 * 24)
  );
  
  return daysSinceChange >= maxAgeDays;
}

// Export configuration constants for use in other modules
export const PASSWORD_CONFIG = {
  SALT_ROUNDS,
  MAX_LOGIN_ATTEMPTS,
  LOCKOUT_DURATION_MINUTES,
  RESET_TOKEN_EXPIRY_HOURS,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH
}; 