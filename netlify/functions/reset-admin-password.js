const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');
const prismaClient = new PrismaClient();

const handler = async (event, context) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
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

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    // Parse body
    let body = {};
    if (event.body) {
      try {
        body = JSON.parse(event.body);
      } catch (e) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Invalid JSON body' })
        };
      }
    }

    const { secretKey } = body;

    // Simple security check - in production, use a proper secret
    if (secretKey !== 'reset-admin-2024') {
      return {
        statusCode: 403,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'Invalid secret key' })
      };
    }

    // Reset admin password to SHA-256 hash of 'admin123'
    const newPasswordHash = crypto.createHash('sha256').update('admin123').digest('hex');

    // Update admin user
    const updatedUser = await prismaClient.user.updateMany({
      where: { username: 'admin' },
      data: { 
        password: newPasswordHash,
        passwordChangedAt: new Date(),
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastFailedLogin: null
      }
    });

    if (updatedUser.count === 0) {
      // Create admin user if it doesn't exist
      await prismaClient.user.create({
        data: {
          username: 'admin',
          password: newPasswordHash,
          name: 'Admin User',
          email: 'admin@thefarm.com',
          role: 'admin',
          passwordChangedAt: new Date()
        }
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ 
          message: 'Admin user created with password: admin123',
          note: 'Password is hashed with SHA-256 for compatibility'
        })
      };
    }

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ 
        message: 'Admin password reset to: admin123',
        note: 'Password is hashed with SHA-256 for compatibility',
        updated: updatedUser.count
      })
    };

  } catch (error) {
    console.error('Error resetting admin password:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Failed to reset password', error: error.message })
    };
  }
};

module.exports = { handler }; 