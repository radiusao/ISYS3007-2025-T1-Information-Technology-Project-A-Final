import express from 'express';
import { requireAuth, requireRole, requirePermission } from '../middleware/authMiddleware.js';
import { adminRateLimit } from '../middleware/rateLimitMiddleware.js';
import { getRateLimitViolations, getRateLimitStats, cleanupOldLogs } from '../utils/rateLimitMonitor.js';

const router = express.Router();

// All admin routes require authentication and admin permissions
router.use(requireAuth, adminRateLimit);

// GET rate limit violations - Requires auditlogs.read permission
router.get('/rate-limits/violations', requirePermission('auditlogs', 'read'), async (req, res) => {
  try {
    const { startDate, endDate, ip, userId, limit } = req.query;
    const violations = await getRateLimitViolations({
      startDate,
      endDate,
      ip,
      userId,
      limit: limit ? parseInt(limit) : 100
    });
    
    res.json({
      count: violations.length,
      violations
    });
  } catch (error) {
    console.error('Error fetching rate limit violations:', error);
    res.status(500).json({ message: 'Error fetching rate limit violations' });
  }
});

// GET rate limit statistics - Requires auditlogs.read permission
router.get('/rate-limits/stats', requirePermission('auditlogs', 'read'), async (req, res) => {
  try {
    const { timeRange = '24h' } = req.query;
    const stats = await getRateLimitStats(timeRange);
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching rate limit stats:', error);
    res.status(500).json({ message: 'Error fetching rate limit statistics' });
  }
});

// POST cleanup old rate limit logs - Requires auditlogs.read permission (admin action)
router.post('/rate-limits/cleanup', requirePermission('auditlogs', 'read'), async (req, res) => {
  try {
    const { daysToKeep = 30 } = req.body;
    const deletedCount = await cleanupOldLogs(daysToKeep);
    
    res.json({
      message: `Cleaned up ${deletedCount} old rate limit logs`,
      deletedCount
    });
  } catch (error) {
    console.error('Error cleaning up rate limit logs:', error);
    res.status(500).json({ message: 'Error cleaning up rate limit logs' });
  }
});

// GET system health and metrics - Requires auditlogs.read permission
router.get('/health', requirePermission('auditlogs', 'read'), async (req, res) => {
  try {
    const stats = await getRateLimitStats('1h');
    
    res.json({
      status: 'OK',
      timestamp: new Date(),
      rateLimits: {
        lastHour: stats.totalViolations,
        uniqueIps: stats.uniqueIps
      }
    });
  } catch (error) {
    console.error('Error fetching system health:', error);
    res.status(500).json({ message: 'Error fetching system health' });
  }
});

export default router; 