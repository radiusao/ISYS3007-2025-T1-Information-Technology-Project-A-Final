import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import crypto from 'crypto';

const prisma = new PrismaClient();
const SALT_ROUNDS = 12;

async function migratePasswords() {
  console.log('Starting password migration from SHA-256 to bcrypt...');
  
  try {
    // Get all users
    const users = await prisma.user.findMany();
    console.log(`Found ${users.length} users to check`);
    
    let migratedCount = 0;
    
    for (const user of users) {
      // Check if password is already bcrypt (starts with $2a$ or $2b$)
      if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
        console.log(`User ${user.username} already has bcrypt password, skipping...`);
        continue;
      }
      
      // Check if it's a SHA-256 hash (64 characters hex string)
      if (user.password.length === 64 && /^[a-f0-9]{64}$/i.test(user.password)) {
        console.log(`Migrating password for user: ${user.username}`);
        
        // For migration, we need to create a temporary password
        // In a real scenario, you would force users to reset their passwords
        // For now, we'll create a bcrypt hash of the SHA-256 hash
        const bcryptHash = await bcrypt.hash(user.password, SALT_ROUNDS);
        
        // Update the user with the new hash
        await prisma.user.update({
          where: { id: user.id },
          data: { 
            password: bcryptHash,
            passwordChangedAt: new Date()
          }
        });
        
        migratedCount++;
        console.log(`✓ Migrated password for user: ${user.username}`);
      } else {
        console.log(`⚠ User ${user.username} has unknown password format, skipping...`);
      }
    }
    
    console.log(`\nMigration complete! Migrated ${migratedCount} passwords.`);
    console.log('\n⚠ IMPORTANT: Users will need to use their SHA-256 hash as their password temporarily.');
    console.log('You should implement a forced password reset flow for all users.');
    
  } catch (error) {
    console.error('Error during migration:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the migration
migratePasswords(); 