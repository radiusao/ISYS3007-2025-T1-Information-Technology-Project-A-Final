import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

const prisma = new PrismaClient();

async function setupDatabase() {
  try {
    console.log('Setting up the database...');
    
    // Run migrations to ensure the database is up to date
    console.log('Running migrations...');
    execSync('npx prisma migrate deploy', { stdio: 'inherit' });
    
    // Seed the database with initial data
    console.log('Seeding the database...');
    execSync('npx ts-node-esm prisma/seed.ts', { stdio: 'inherit' });
    
    console.log('Database setup completed successfully!');
  } catch (error) {
    console.error('Error setting up the database:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the setup if this file is executed directly
if (require.main === module) {
  setupDatabase();
}

export default setupDatabase;
