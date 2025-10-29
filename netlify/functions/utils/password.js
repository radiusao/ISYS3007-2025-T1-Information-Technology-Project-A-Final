const bcrypt = require('bcrypt');
const crypto = require('crypto');

// Configuration
const SALT_ROUNDS = 12;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 30;
const RESET_TOKEN_EXPIRY_HOURS = 1;

/**
 * Hash a password using bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} - Hashed password
 */
async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verify a password against a hash
 * @param {string} password - Plain text password
 * @param {string} hash - Hashed password
 * @returns {Promise<boolean>} - True if password matches
 */
async function verifyPassword(password, hash) {
  // Check if it's a legacy SHA-256 hash (64 characters hex string)
  if (hash.length === 64 && /^[a-f0-9]{64}$/i.test(hash)) {
    // Legacy SHA-256 comparison
    const legacyHash = crypto.createHash('sha256').update(password).digest('hex');
    return hash === legacyHash;
  }
  
  // Otherwise use bcrypt
  return await bcrypt.compare(password, hash);
}

/**
 * Generate a secure random token for password reset
 * @returns {string} - Random token
 */
function generateResetToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Calculate reset token expiry time
 * @returns {Date} - Expiry date/time
 */
function getResetTokenExpiry() {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + RESET_TOKEN_EXPIRY_HOURS);
  return expiry;
}

/**
 * Check if an account should be locked due to failed login attempts
 * @param {number} failedAttempts - Number of failed login attempts
 * @returns {boolean} - True if account should be locked
 */
function shouldLockAccount(failedAttempts) {
  return failedAttempts >= MAX_LOGIN_ATTEMPTS;
}

/**
 * Calculate lockout end time
 * @returns {Date} - Lockout end date/time
 */
function getLockoutEndTime() {
  const lockoutEnd = new Date();
  lockoutEnd.setMinutes(lockoutEnd.getMinutes() + LOCKOUT_DURATION_MINUTES);
  return lockoutEnd;
}

/**
 * Check if account is currently locked
 * @param {Date|null} lockedUntil - Lockout end time
 * @returns {boolean} - True if account is locked
 */
function isAccountLocked(lockedUntil) {
  if (!lockedUntil) return false;
  return new Date() < new Date(lockedUntil);
}

module.exports = {
  hashPassword,
  verifyPassword,
  generateResetToken,
  getResetTokenExpiry,
  shouldLockAccount,
  getLockoutEndTime,
  isAccountLocked,
  MAX_LOGIN_ATTEMPTS,
  LOCKOUT_DURATION_MINUTES
}; 