const { PrismaClient } = require('@prisma/client');
const prismaClient = new PrismaClient();

const handler = async (event, context) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: ''
    };
  }

  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    // Find admin user
    const adminUser = await prismaClient.user.findFirst({
      where: { username: 'admin' }
    });

    if (!adminUser) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'Admin user not found' })
      };
    }

    // Check password format
    const passwordInfo = {
      username: adminUser.username,
      passwordLength: adminUser.password.length,
      isSHA256: adminUser.password.length === 64 && /^[a-f0-9]{64}$/i.test(adminUser.password),
      isBcrypt: adminUser.password.startsWith('$2a$') || adminUser.password.startsWith('$2b$'),
      passwordChangedAt: adminUser.passwordChangedAt,
      failedLoginAttempts: adminUser.failedLoginAttempts,
      lockedUntil: adminUser.lockedUntil
    };

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify(passwordInfo)
    };

  } catch (error) {
    console.error('Error in debug-user function:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Failed to get user info', error: error.message })
    };
  }
};

module.exports = { handler }; 