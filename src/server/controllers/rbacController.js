import { RBACService } from '../services/rbacService.js';
import { AuditService } from '../services/auditService.js';

export const rbacController = {
  /**
   * Get all roles
   */
  getAllRoles: async (req, res) => {
    try {
      const roles = await RBACService.getAllRoles();
      res.json(roles);
    } catch (error) {
      console.error('Error getting roles:', error);
      res.status(500).json({ message: 'Error retrieving roles' });
    }
  },

  /**
   * Create a new role
   */
  createRole: async (req, res) => {
    try {
      const { name, description, permissions } = req.body;

      const role = await RBACService.createRole({
        name,
        description,
        permissions
      });

      // Log the role creation
      await AuditService.logRoleChange({
        userId: req.user.id,
        roleId: role.id,
        action: 'created',
        changes: { name, description, permissions },
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent']
      });

      res.status(201).json(role);
    } catch (error) {
      console.error('Error creating role:', error);
      if (error.code === 'P2002') {
        res.status(400).json({ message: 'Role name already exists' });
      } else {
        res.status(500).json({ message: 'Error creating role' });
      }
    }
  },

  /**
   * Update a role
   */
  updateRole: async (req, res) => {
    try {
      const { id } = req.params;
      const { name, description, permissions } = req.body;

      const role = await RBACService.updateRole(id, {
        name,
        description,
        permissions
      });

      // Log the role update
      await AuditService.logRoleChange({
        userId: req.user.id,
        roleId: id,
        action: 'updated',
        changes: { name, description, permissions },
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent']
      });

      res.json(role);
    } catch (error) {
      console.error('Error updating role:', error);
      if (error.message === 'Cannot modify system roles') {
        res.status(403).json({ message: error.message });
      } else if (error.code === 'P2025') {
        res.status(404).json({ message: 'Role not found' });
      } else {
        res.status(500).json({ message: 'Error updating role' });
      }
    }
  },

  /**
   * Delete a role
   */
  deleteRole: async (req, res) => {
    try {
      const { id } = req.params;

      await RBACService.deleteRole(id);

      // Log the role deletion
      await AuditService.logRoleChange({
        userId: req.user.id,
        roleId: id,
        action: 'deleted',
        changes: {},
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent']
      });

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting role:', error);
      if (error.message === 'Cannot delete system roles') {
        res.status(403).json({ message: error.message });
      } else if (error.code === 'P2025') {
        res.status(404).json({ message: 'Role not found' });
      } else {
        res.status(500).json({ message: 'Error deleting role' });
      }
    }
  },

  /**
   * Get all permissions
   */
  getAllPermissions: async (req, res) => {
    try {
      const permissions = await RBACService.getAllPermissions();
      res.json(permissions);
    } catch (error) {
      console.error('Error getting permissions:', error);
      res.status(500).json({ message: 'Error retrieving permissions' });
    }
  },

  /**
   * Assign role to user
   */
  assignRole: async (req, res) => {
    try {
      const { userId, roleId } = req.body;

      const userRole = await RBACService.assignRole(userId, roleId);

      // Log the role assignment
      await AuditService.logRoleAssignment({
        adminUserId: req.user.id,
        targetUserId: userId,
        roleId,
        action: 'assigned',
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent']
      });

      res.status(201).json(userRole);
    } catch (error) {
      console.error('Error assigning role:', error);
      if (error.code === 'P2002') {
        res.status(400).json({ message: 'User already has this role' });
      } else if (error.code === 'P2003') {
        res.status(400).json({ message: 'Invalid user or role ID' });
      } else {
        res.status(500).json({ message: 'Error assigning role' });
      }
    }
  },

  /**
   * Remove role from user
   */
  removeRole: async (req, res) => {
    try {
      const { userId, roleId } = req.body;

      await RBACService.removeRole(userId, roleId);

      // Log the role removal
      await AuditService.logRoleAssignment({
        adminUserId: req.user.id,
        targetUserId: userId,
        roleId,
        action: 'removed',
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent']
      });

      res.status(204).send();
    } catch (error) {
      console.error('Error removing role:', error);
      res.status(500).json({ message: 'Error removing role' });
    }
  },

  /**
   * Get user permissions
   */
  getUserPermissions: async (req, res) => {
    try {
      const { userId } = req.params;
      const permissions = await RBACService.getUserPermissions(userId);
      res.json({ permissions });
    } catch (error) {
      console.error('Error getting user permissions:', error);
      res.status(500).json({ message: 'Error retrieving user permissions' });
    }
  },

  /**
   * Initialize default permissions
   */
  initializePermissions: async (req, res) => {
    try {
      await RBACService.initializeDefaultPermissions();
      
      // Log the initialization
      await AuditService.logSecurityEvent({
        userId: req.user.id,
        action: 'permissions.initialized',
        details: {
          timestamp: new Date().toISOString()
        },
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent']
      });

      res.json({ message: 'Default permissions and roles initialized successfully' });
    } catch (error) {
      console.error('Error initializing permissions:', error);
      res.status(500).json({ message: 'Error initializing permissions' });
    }
  },

  /**
   * Get audit logs
   */
  getAuditLogs: async (req, res) => {
    try {
      const { userId, action, resource, startDate, endDate, limit, offset } = req.query;
      
      const result = await AuditService.getAuditLogs({
        userId,
        action,
        resource,
        startDate,
        endDate,
        limit: limit ? parseInt(limit) : 100,
        offset: offset ? parseInt(offset) : 0
      });

      res.json(result);
    } catch (error) {
      console.error('Error getting audit logs:', error);
      res.status(500).json({ message: 'Error retrieving audit logs' });
    }
  },

  /**
   * Get audit statistics
   */
  getAuditStatistics: async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      const stats = await AuditService.getStatistics({
        startDate,
        endDate
      });

      res.json(stats);
    } catch (error) {
      console.error('Error getting audit statistics:', error);
      res.status(500).json({ message: 'Error retrieving audit statistics' });
    }
  }
}; 