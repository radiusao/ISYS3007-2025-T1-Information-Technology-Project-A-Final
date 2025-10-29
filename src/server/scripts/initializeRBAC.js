import { RBACService } from '../services/rbacService.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function initializeRBAC() {
  try {
    console.log('Initializing RBAC permissions and roles...');
    
    // Initialize default permissions and roles
    await RBACService.initializeDefaultPermissions();
    
    // Migrate existing users with 'admin' role to have the admin role in the new system
    const adminUsers = await prisma.user.findMany({
      where: { role: 'admin' }
    });
    
    if (adminUsers.length > 0) {
      const adminRole = await prisma.role.findUnique({
        where: { name: 'admin' }
      });
      
      if (adminRole) {
        for (const user of adminUsers) {
          // Check if user already has the admin role
          const existingUserRole = await prisma.userRole.findFirst({
            where: {
              userId: user.id,
              roleId: adminRole.id
            }
          });
          
          if (!existingUserRole) {
            await prisma.userRole.create({
              data: {
                userId: user.id,
                roleId: adminRole.id
              }
            });
            console.log(`Assigned admin role to user: ${user.username}`);
          }
        }
      }
    }
    
    // Migrate existing users with 'editor' role to have the editor role in the new system
    const editorUsers = await prisma.user.findMany({
      where: { role: 'editor' }
    });
    
    if (editorUsers.length > 0) {
      const editorRole = await prisma.role.findUnique({
        where: { name: 'editor' }
      });
      
      if (editorRole) {
        for (const user of editorUsers) {
          // Check if user already has the editor role
          const existingUserRole = await prisma.userRole.findFirst({
            where: {
              userId: user.id,
              roleId: editorRole.id
            }
          });
          
          if (!existingUserRole) {
            await prisma.userRole.create({
              data: {
                userId: user.id,
                roleId: editorRole.id
              }
            });
            console.log(`Assigned editor role to user: ${user.username}`);
          }
        }
      }
    }
    
    console.log('RBAC initialization completed successfully!');
    
    // Display summary
    const roleCount = await prisma.role.count();
    const permissionCount = await prisma.permission.count();
    const userRoleCount = await prisma.userRole.count();
    
    console.log('\nSummary:');
    console.log(`- Roles created: ${roleCount}`);
    console.log(`- Permissions created: ${permissionCount}`);
    console.log(`- User role assignments: ${userRoleCount}`);
    
  } catch (error) {
    console.error('Error initializing RBAC:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the initialization
initializeRBAC(); 