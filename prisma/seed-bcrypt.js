import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();
const SALT_ROUNDS = 12;

async function main() {
  console.log('Updating users with bcrypt passwords...');
  
  // User data
  const users = [
    {
      username: "admin",
      plainPassword: "admin123",
      name: "Admin User",
      email: "admin@thefarm.com",
      role: "admin"
    },
    {
      username: "editor",
      plainPassword: "editor123",
      name: "Content Editor",
      email: "editor@thefarm.com",
      role: "editor"
    }
  ];
  
  // Update existing users or create new ones
  for (const userData of users) {
    const hashedPassword = await bcrypt.hash(userData.plainPassword, SALT_ROUNDS);
    
    await prisma.user.upsert({
      where: { username: userData.username },
      update: { 
        password: hashedPassword,
        passwordChangedAt: new Date(),
        failedLoginAttempts: 0,
        lockedUntil: null
      },
      create: {
        username: userData.username,
        password: hashedPassword,
        name: userData.name,
        email: userData.email,
        role: userData.role,
        passwordChangedAt: new Date()
      }
    });
    
    console.log(`Updated/created user: ${userData.username} with password: ${userData.plainPassword}`);
  }
  
  console.log('User password update completed.');
  console.log('\nYou can now login with:');
  console.log('Username: admin');
  console.log('Password: admin123');
}

main()
  .catch((e) => {
    console.error('Error updating user passwords:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 