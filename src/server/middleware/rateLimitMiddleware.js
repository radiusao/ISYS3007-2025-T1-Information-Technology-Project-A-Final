import rateLimit from 'express-rate-limit';
import slowDown from 'express-slow-down';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Log rate limit violations to database
 */
const logRateLimitViolation = async (req, endpoint, reason) => {
  try {
    const ip = req.ip || req.connection.remoteAddress;
    const userId = req.user?.id || null;
    
    console.log(`Rate limit violation: ${reason} - IP: ${ip}, User: ${userId}, Endpoint: ${endpoint}`);
    
    // Save to database
    await prisma.rateLimitLog.create({
      data: {
        ip,
        userId,
        endpoint,
        reason
      }
    });
  } catch (error) {
    console.error('Error logging rate limit violation:', error);
  }
};

/**
 * Custom key generator that uses user ID for authenticated users, IP for anonymous
 */
const keyGenerator = (req) => {
  if (req.user && req.user.id) {
    return `user_${req.user.id}`;
  }
  return req.ip || req.connection.remoteAddress;
};

/**
 * Standard rate limiter for general API endpoints
 * Anonymous: 100 requests per 15 minutes
 * Authenticated: 1000 requests per 15 minutes
 */
export const standardRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: (req) => (req.user ? 1000 : 100),
  keyGenerator,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logRateLimitViolation(req, req.path, 'Standard rate limit exceeded');
    res.status(429).json({
      message: 'Too many requests, please try again later.',
      retryAfter: req.rateLimit.resetTime
    });
  }
});

/**
 * Strict rate limiter for sensitive endpoints (login, password reset, etc.)
 * 5 attempts per 15 minutes per IP (regardless of authentication)
 */
export const strictRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  skipSuccessfulRequests: false,
  keyGenerator: (req) => req.ip || req.connection.remoteAddress, // Always use IP for sensitive endpoints
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logRateLimitViolation(req, req.path, 'Strict rate limit exceeded');
    res.status(429).json({
      message: 'Too many attempts, please try again later.',
      retryAfter: req.rateLimit.resetTime
    });
  }
});

/**
 * Very strict rate limiter for admin endpoints
 * Anonymous: Not allowed (handled by auth middleware)
 * Authenticated: 50 requests per 15 minutes
 */
export const adminRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50,
  keyGenerator,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => !req.user, // Skip if not authenticated (auth middleware will handle)
  handler: (req, res) => {
    logRateLimitViolation(req, req.path, 'Admin rate limit exceeded');
    res.status(429).json({
      message: 'Too many admin requests, please try again later.',
      retryAfter: req.rateLimit.resetTime
    });
  }
});

/**
 * Progressive slow down for failed login attempts
 * Adds delay after 2 failed attempts
 */
export const loginSlowDown = slowDown({
  windowMs: 15 * 60 * 1000, // 15 minutes
  delayAfter: 2, // Start slowing down after 2 requests
  delayMs: (hits) => hits * 1000, // Add 1 second delay per attempt (exponential: 1s, 2s, 3s, etc.)
  maxDelayMs: 20000, // Maximum delay of 20 seconds
  keyGenerator: (req) => req.ip || req.connection.remoteAddress,
  onLimitReached: (req) => {
    logRateLimitViolation(req, '/login', 'Login slow down limit reached');
  }
});

/**
 * Create endpoint rate limiter for write operations
 * Anonymous: 10 per hour
 * Authenticated: 100 per hour
 */
export const createRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: (req) => (req.user ? 100 : 10),
  keyGenerator,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logRateLimitViolation(req, req.path, 'Create rate limit exceeded');
    res.status(429).json({
      message: 'Too many create requests, please try again later.',
      retryAfter: req.rateLimit.resetTime
    });
  }
});

/**
 * File upload rate limiter
 * Very restrictive to prevent abuse
 */
export const uploadRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: (req) => (req.user ? 20 : 2),
  keyGenerator,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logRateLimitViolation(req, req.path, 'Upload rate limit exceeded');
    res.status(429).json({
      message: 'Too many upload requests, please try again later.',
      retryAfter: req.rateLimit.resetTime
    });
  }
});

/**
 * API key rate limiter for external integrations
 * Can be customized per API key
 */
export const apiKeyRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute default
  keyGenerator: (req) => req.headers['x-api-key'] || req.ip,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logRateLimitViolation(req, req.path, 'API key rate limit exceeded');
    res.status(429).json({
      message: 'API rate limit exceeded.',
      retryAfter: req.rateLimit.resetTime
    });
  }
}); 