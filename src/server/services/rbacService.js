import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * RBAC Service for managing roles, permissions, and access control
 */
export class RBACService {
  /**
   * Check if a user has a specific permission
   * @param {string} userId - User ID
   * @param {string} resource - Resource name (e.g., 'tours', 'events')
   * @param {string} action - Action name (e.g., 'create', 'read', 'update', 'delete')
   * @returns {Promise<boolean>} - True if user has permission
   */
  static async hasPermission(userId, resource, action) {
    try {
      // First check if user has the legacy role field set to 'admin'
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true }
      });

      if (user?.role === 'admin') {
        return true; // Admin has all permissions
      }

      // Check fine-grained permissions
      const userPermissions = await prisma.user.findUnique({
        where: { id: userId },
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

      if (!userPermissions) {
        return false;
      }

      // Check if any of the user's roles have the required permission
      for (const userRole of userPermissions.userRoles) {
        for (const rolePermission of userRole.role.permissions) {
          if (
            rolePermission.permission.resource === resource &&
            rolePermission.permission.action === action
          ) {
            return true;
          }
        }
      }

      return false;
    } catch (error) {
      console.error('Error checking permission:', error);
      return false;
    }
  }

  /**
   * Get all permissions for a user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} - Array of permissions
   */
  static async getUserPermissions(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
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
        return [];
      }

      const permissions = new Set();

      // If user has admin role, return all permissions
      if (user.role === 'admin') {
        const allPermissions = await prisma.permission.findMany();
        return allPermissions.map(p => `${p.resource}.${p.action}`);
      }

      // Collect all unique permissions from all roles
      for (const userRole of user.userRoles) {
        for (const rolePermission of userRole.role.permissions) {
          const p = rolePermission.permission;
          permissions.add(`${p.resource}.${p.action}`);
        }
      }

      return Array.from(permissions);
    } catch (error) {
      console.error('Error getting user permissions:', error);
      return [];
    }
  }

  /**
   * Create a new role
   * @param {Object} roleData - Role data
   * @returns {Promise<Object>} - Created role
   */
  static async createRole(roleData) {
    const { name, description, permissions = [] } = roleData;

    try {
      const role = await prisma.role.create({
        data: {
          name,
          description,
          permissions: {
            create: permissions.map(permissionId => ({
              permission: { connect: { id: permissionId } }
            }))
          }
        },
        include: {
          permissions: {
            include: {
              permission: true
            }
          }
        }
      });

      return role;
    } catch (error) {
      console.error('Error creating role:', error);
      throw error;
    }
  }

  /**
   * Update a role
   * @param {string} roleId - Role ID
   * @param {Object} roleData - Role data to update
   * @returns {Promise<Object>} - Updated role
   */
  static async updateRole(roleId, roleData) {
    const { name, description, permissions } = roleData;

    try {
      // Check if role is a system role
      const existingRole = await prisma.role.findUnique({
        where: { id: roleId }
      });

      if (existingRole?.isSystem) {
        throw new Error('Cannot modify system roles');
      }

      // Update role
      const role = await prisma.role.update({
        where: { id: roleId },
        data: {
          name,
          description,
          ...(permissions && {
            permissions: {
              deleteMany: {},
              create: permissions.map(permissionId => ({
                permission: { connect: { id: permissionId } }
              }))
            }
          })
        },
        include: {
          permissions: {
            include: {
              permission: true
            }
          }
        }
      });

      return role;
    } catch (error) {
      console.error('Error updating role:', error);
      throw error;
    }
  }

  /**
   * Delete a role
   * @param {string} roleId - Role ID
   * @returns {Promise<void>}
   */
  static async deleteRole(roleId) {
    try {
      // Check if role is a system role
      const role = await prisma.role.findUnique({
        where: { id: roleId }
      });

      if (role?.isSystem) {
        throw new Error('Cannot delete system roles');
      }

      await prisma.role.delete({
        where: { id: roleId }
      });
    } catch (error) {
      console.error('Error deleting role:', error);
      throw error;
    }
  }

  /**
   * Assign a role to a user
   * @param {string} userId - User ID
   * @param {string} roleId - Role ID
   * @returns {Promise<Object>} - Created user role
   */
  static async assignRole(userId, roleId) {
    try {
      const userRole = await prisma.userRole.create({
        data: {
          userId,
          roleId
        },
        include: {
          role: true,
          user: true
        }
      });

      return userRole;
    } catch (error) {
      console.error('Error assigning role:', error);
      throw error;
    }
  }

  /**
   * Remove a role from a user
   * @param {string} userId - User ID
   * @param {string} roleId - Role ID
   * @returns {Promise<void>}
   */
  static async removeRole(userId, roleId) {
    try {
      await prisma.userRole.deleteMany({
        where: {
          userId,
          roleId
        }
      });
    } catch (error) {
      console.error('Error removing role:', error);
      throw error;
    }
  }

  /**
   * Get all roles
   * @returns {Promise<Array>} - Array of roles
   */
  static async getAllRoles() {
    try {
      const roles = await prisma.role.findMany({
        include: {
          permissions: {
            include: {
              permission: true
            }
          },
          _count: {
            select: { userRoles: true }
          }
        }
      });

      return roles;
    } catch (error) {
      console.error('Error getting roles:', error);
      throw error;
    }
  }

  /**
   * Get all permissions
   * @returns {Promise<Array>} - Array of permissions
   */
  static async getAllPermissions() {
    try {
      const permissions = await prisma.permission.findMany({
        orderBy: [
          { resource: 'asc' },
          { action: 'asc' }
        ]
      });

      return permissions;
    } catch (error) {
      console.error('Error getting permissions:', error);
      throw error;
    }
  }

  /**
   * Create a permission
   * @param {Object} permissionData - Permission data
   * @returns {Promise<Object>} - Created permission
   */
  static async createPermission(permissionData) {
    const { resource, action, description } = permissionData;

    try {
      const permission = await prisma.permission.create({
        data: {
          resource,
          action,
          description
        }
      });

      return permission;
    } catch (error) {
      console.error('Error creating permission:', error);
      throw error;
    }
  }

  /**
   * Initialize default permissions and roles
   * @returns {Promise<void>}
   */
  static async initializeDefaultPermissions() {
    try {
      // Define default permissions
      const defaultPermissions = [
        // User permissions
        { resource: 'users', action: 'create', description: 'Create new users' },
        { resource: 'users', action: 'read', description: 'View user information' },
        { resource: 'users', action: 'update', description: 'Update user information' },
        { resource: 'users', action: 'delete', description: 'Delete users' },
        
        // Tour permissions
        { resource: 'tours', action: 'create', description: 'Create new tours' },
        { resource: 'tours', action: 'read', description: 'View tours' },
        { resource: 'tours', action: 'update', description: 'Update tours' },
        { resource: 'tours', action: 'delete', description: 'Delete tours' },
        
        // Event permissions
        { resource: 'events', action: 'create', description: 'Create new events' },
        { resource: 'events', action: 'read', description: 'View events' },
        { resource: 'events', action: 'update', description: 'Update events' },
        { resource: 'events', action: 'delete', description: 'Delete events' },
        
        // Tenant permissions
        { resource: 'tenants', action: 'create', description: 'Create new tenants' },
        { resource: 'tenants', action: 'read', description: 'View tenants' },
        { resource: 'tenants', action: 'update', description: 'Update tenants' },
        { resource: 'tenants', action: 'delete', description: 'Delete tenants' },
        
        // Map marker permissions
        { resource: 'mapmarkers', action: 'create', description: 'Create new map markers' },
        { resource: 'mapmarkers', action: 'read', description: 'View map markers' },
        { resource: 'mapmarkers', action: 'update', description: 'Update map markers' },
        { resource: 'mapmarkers', action: 'delete', description: 'Delete map markers' },
        
        // Role permissions
        { resource: 'roles', action: 'create', description: 'Create new roles' },
        { resource: 'roles', action: 'read', description: 'View roles' },
        { resource: 'roles', action: 'update', description: 'Update roles' },
        { resource: 'roles', action: 'delete', description: 'Delete roles' },
        
        // Audit log permissions
        { resource: 'auditlogs', action: 'read', description: 'View audit logs' }
      ];

      // Create permissions if they don't exist
      for (const perm of defaultPermissions) {
        await prisma.permission.upsert({
          where: {
            resource_action: {
              resource: perm.resource,
              action: perm.action
            }
          },
          update: {
            description: perm.description
          },
          create: perm
        });
      }

      // Create default roles
      const adminPermissions = await prisma.permission.findMany();
      
      // Admin role - all permissions
      await prisma.role.upsert({
        where: { name: 'admin' },
        update: {},
        create: {
          name: 'admin',
          description: 'Full system access',
          isSystem: true,
          permissions: {
            create: adminPermissions.map(p => ({
              permission: { connect: { id: p.id } }
            }))
          }
        }
      });

      // Editor role - content management permissions
      const editorPermissions = await prisma.permission.findMany({
        where: {
          OR: [
            { resource: 'tours', action: { in: ['create', 'read', 'update'] } },
            { resource: 'events', action: { in: ['create', 'read', 'update'] } },
            { resource: 'tenants', action: { in: ['create', 'read', 'update'] } },
            { resource: 'mapmarkers', action: { in: ['create', 'read', 'update'] } }
          ]
        }
      });

      await prisma.role.upsert({
        where: { name: 'editor' },
        update: {},
        create: {
          name: 'editor',
          description: 'Content management access',
          isSystem: true,
          permissions: {
            create: editorPermissions.map(p => ({
              permission: { connect: { id: p.id } }
            }))
          }
        }
      });

      // Viewer role - read-only permissions
      const viewerPermissions = await prisma.permission.findMany({
        where: {
          action: 'read'
        }
      });

      await prisma.role.upsert({
        where: { name: 'viewer' },
        update: {},
        create: {
          name: 'viewer',
          description: 'Read-only access',
          isSystem: true,
          permissions: {
            create: viewerPermissions.map(p => ({
              permission: { connect: { id: p.id } }
            }))
          }
        }
      });

      console.log('Default permissions and roles initialized');
    } catch (error) {
      console.error('Error initializing default permissions:', error);
      throw error;
    }
  }
}

export default RBACService; 