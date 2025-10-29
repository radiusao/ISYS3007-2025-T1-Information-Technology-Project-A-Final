import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Get rate limit violations for monitoring
 */
export const getRateLimitViolations = async (filters = {}) => {
  const { startDate, endDate, ip, userId, limit = 100 } = filters;
  
  const where = {};
  
  if (startDate || endDate) {
    where.timestamp = {};
    if (startDate) where.timestamp.gte = new Date(startDate);
    if (endDate) where.timestamp.lte = new Date(endDate);
  }
  
  if (ip) where.ip = ip;
  if (userId) where.userId = userId;
  
  return await prisma.rateLimitLog.findMany({
    where,
    orderBy: { timestamp: 'desc' },
    take: limit,
    include: {
      user: {
        select: {
          id: true,
          username: true,
          email: true
        }
      }
    }
  });
};

/**
 * Get rate limit statistics
 */
export const getRateLimitStats = async (timeRange = '24h') => {
  const now = new Date();
  let startTime;
  
  switch (timeRange) {
    case '1h':
      startTime = new Date(now.getTime() - 60 * 60 * 1000);
      break;
    case '24h':
      startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      break;
    case '7d':
      startTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '30d':
      startTime = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    default:
      startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  }
  
  const violations = await prisma.rateLimitLog.findMany({
    where: {
      timestamp: {
        gte: startTime
      }
    }
  });
  
  // Group by IP
  const byIp = violations.reduce((acc, violation) => {
    acc[violation.ip] = (acc[violation.ip] || 0) + 1;
    return acc;
  }, {});
  
  // Group by endpoint
  const byEndpoint = violations.reduce((acc, violation) => {
    acc[violation.endpoint] = (acc[violation.endpoint] || 0) + 1;
    return acc;
  }, {});
  
  // Group by reason
  const byReason = violations.reduce((acc, violation) => {
    acc[violation.reason] = (acc[violation.reason] || 0) + 1;
    return acc;
  }, {});
  
  // Find top offenders
  const topOffenderIps = Object.entries(byIp)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([ip, count]) => ({ ip, count }));
  
  return {
    totalViolations: violations.length,
    timeRange,
    startTime,
    byIp: topOffenderIps,
    byEndpoint,
    byReason,
    uniqueIps: Object.keys(byIp).length,
    uniqueUsers: new Set(violations.filter(v => v.userId).map(v => v.userId)).size
  };
};

/**
 * Clean up old rate limit logs
 */
export const cleanupOldLogs = async (daysToKeep = 30) => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
  
  const result = await prisma.rateLimitLog.deleteMany({
    where: {
      timestamp: {
        lt: cutoffDate
      }
    }
  });
  
  return result.count;
}; 