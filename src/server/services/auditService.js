import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Audit Service for tracking security-related events
 */
export class AuditService {
  /**
   * Log an audit event
   * @param {Object} eventData - Event data
   * @returns {Promise<Object>} - Created audit log entry
   */
  static async log(eventData) {
    const { userId, action, resource, details, ip, userAgent } = eventData;

    try {
      const auditLog = await prisma.auditLog.create({
        data: {
          userId,
          action,
          resource,
          details,
          ip,
          userAgent
        }
      });

      return auditLog;
    } catch (error) {
      console.error('Error creating audit log:', error);
      // Don't throw error to prevent audit logging from breaking the main flow
      return null;
    }
  }

  /**
   * Log a permission change event
   * @param {Object} data - Event data
   * @returns {Promise<Object>} - Created audit log entry
   */
  static async logPermissionChange(data) {
    const { userId, roleId, permissionId, action, ip, userAgent } = data;

    const details = {
      roleId,
      permissionId,
      timestamp: new Date().toISOString()
    };

    return this.log({
      userId,
      action: `permission.${action}`,
      resource: `Role:${roleId}`,
      details,
      ip,
      userAgent
    });
  }

  /**
   * Log a role assignment event
   * @param {Object} data - Event data
   * @returns {Promise<Object>} - Created audit log entry
   */
  static async logRoleAssignment(data) {
    const { adminUserId, targetUserId, roleId, action, ip, userAgent } = data;

    const details = {
      targetUserId,
      roleId,
      timestamp: new Date().toISOString()
    };

    return this.log({
      userId: adminUserId,
      action: `user.role.${action}`,
      resource: `User:${targetUserId}`,
      details,
      ip,
      userAgent
    });
  }

  /**
   * Log a role change event
   * @param {Object} data - Event data
   * @returns {Promise<Object>} - Created audit log entry
   */
  static async logRoleChange(data) {
    const { userId, roleId, action, changes, ip, userAgent } = data;

    const details = {
      roleId,
      changes,
      timestamp: new Date().toISOString()
    };

    return this.log({
      userId,
      action: `role.${action}`,
      resource: `Role:${roleId}`,
      details,
      ip,
      userAgent
    });
  }

  /**
   * Log a security event
   * @param {Object} data - Event data
   * @returns {Promise<Object>} - Created audit log entry
   */
  static async logSecurityEvent(data) {
    const { userId, action, details, ip, userAgent } = data;

    return this.log({
      userId,
      action: `security.${action}`,
      resource: null,
      details: {
        ...details,
        timestamp: new Date().toISOString()
      },
      ip,
      userAgent
    });
  }

  /**
   * Get audit logs with filtering
   * @param {Object} filters - Filter options
   * @returns {Promise<Array>} - Array of audit logs
   */
  static async getAuditLogs(filters = {}) {
    const { userId, action, resource, startDate, endDate, limit = 100, offset = 0 } = filters;

    try {
      const where = {};

      if (userId) where.userId = userId;
      if (action) where.action = { contains: action };
      if (resource) where.resource = { contains: resource };
      
      if (startDate || endDate) {
        where.timestamp = {};
        if (startDate) where.timestamp.gte = new Date(startDate);
        if (endDate) where.timestamp.lte = new Date(endDate);
      }

      const [logs, total] = await Promise.all([
        prisma.auditLog.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                username: true,
                name: true
              }
            }
          },
          orderBy: { timestamp: 'desc' },
          take: limit,
          skip: offset
        }),
        prisma.auditLog.count({ where })
      ]);

      return {
        logs,
        total,
        limit,
        offset
      };
    } catch (error) {
      console.error('Error getting audit logs:', error);
      throw error;
    }
  }

  /**
   * Get audit logs for a specific user
   * @param {string} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} - Array of audit logs
   */
  static async getUserAuditLogs(userId, options = {}) {
    return this.getAuditLogs({ ...options, userId });
  }

  /**
   * Get audit logs for a specific resource
   * @param {string} resource - Resource identifier
   * @param {Object} options - Query options
   * @returns {Promise<Array>} - Array of audit logs
   */
  static async getResourceAuditLogs(resource, options = {}) {
    return this.getAuditLogs({ ...options, resource });
  }

  /**
   * Clean up old audit logs
   * @param {number} daysToKeep - Number of days to keep logs
   * @returns {Promise<number>} - Number of deleted logs
   */
  static async cleanupOldLogs(daysToKeep = 90) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

      const result = await prisma.auditLog.deleteMany({
        where: {
          timestamp: {
            lt: cutoffDate
          }
        }
      });

      console.log(`Deleted ${result.count} old audit logs`);
      return result.count;
    } catch (error) {
      console.error('Error cleaning up audit logs:', error);
      throw error;
    }
  }

  /**
   * Get audit statistics
   * @param {Object} options - Query options
   * @returns {Promise<Object>} - Audit statistics
   */
  static async getStatistics(options = {}) {
    const { startDate, endDate } = options;

    try {
      const where = {};
      
      if (startDate || endDate) {
        where.timestamp = {};
        if (startDate) where.timestamp.gte = new Date(startDate);
        if (endDate) where.timestamp.lte = new Date(endDate);
      }

      const [total, byAction, byUser] = await Promise.all([
        prisma.auditLog.count({ where }),
        prisma.auditLog.groupBy({
          by: ['action'],
          where,
          _count: true,
          orderBy: {
            _count: {
              action: 'desc'
            }
          }
        }),
        prisma.auditLog.groupBy({
          by: ['userId'],
          where: {
            ...where,
            userId: { not: null }
          },
          _count: true,
          orderBy: {
            _count: {
              userId: 'desc'
            }
          },
          take: 10
        })
      ]);

      return {
        total,
        byAction: byAction.map(item => ({
          action: item.action,
          count: item._count
        })),
        topUsers: byUser.map(item => ({
          userId: item.userId,
          count: item._count
        }))
      };
    } catch (error) {
      console.error('Error getting audit statistics:', error);
      throw error;
    }
  }
}

export default AuditService; 