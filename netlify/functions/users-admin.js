const { PrismaClient } = require('@prisma/client');
const prismaClient = new PrismaClient();

// Try to load auth utilities, but don't fail if they're not available
let requireAuth = null;
let passwordUtils = null;

try {
  const authModule = require('./utils/auth');
  requireAuth = authModule.requireAuth;
} catch (error) {
  console.error('Auth utilities not loaded:', error.message);
}

try {
  passwordUtils = require('./utils/password-safe');
} catch (error) {
  console.error('Password utilities not loaded:', error.message);
}

const adminHandler = async (event, context) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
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

  const path = event.path.replace('/.netlify/functions/users-admin', '');
  const segments = path.split('/').filter(Boolean);

  try {
    // Parse body for POST and PUT requests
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

    // POST /users-admin - Create new user
    if (event.httpMethod === 'POST' && segments.length === 0) {
      console.log('Create user request received');
      console.log('Create user request body:', body);

      const { username, password, name, email, role } = body;

      // Basic validation with specific error message
      const missingFields = [];
      if (!username) missingFields.push('username');
      if (!password) missingFields.push('password');
      if (!name) missingFields.push('name');
      if (!email) missingFields.push('email');
      if (!role) missingFields.push('role');

      if (missingFields.length > 0) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: `Required fields are missing: ${missingFields.join(', ')}`,
            missingFields
          })
        };
      }

      // Check if username exists
      const existingUser = await prismaClient.user.findFirst({
        where: { username }
      });

      if (existingUser) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Username already exists' })
        };
      }

      // Hash password
      let hashedPassword;
      if (passwordUtils && passwordUtils.hashPassword) {
        hashedPassword = await passwordUtils.hashPassword(password);
      } else {
        // Fallback to SHA-256
        const crypto = require('node:crypto');
        hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
      }

      // Create user
      const newUser = await prismaClient.user.create({
        data: {
          username,
          password: hashedPassword,
          name,
          email,
          role,
          passwordChangedAt: new Date()
        }
      });

      // Remove password from response
      const { password: _, ...userWithoutPassword } = newUser;

      return {
        statusCode: 201,
        headers: corsHeaders,
        body: JSON.stringify(userWithoutPassword)
      };
    }

    // PUT /users-admin/:id - Update user
    if (event.httpMethod === 'PUT' && segments.length === 1) {
      const { username, password, name, email, role } = body;
      const userId = segments[0];

      // Check if user exists
      const user = await prismaClient.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'User not found' })
        };
      }

      // Basic validation with specific error message
      const missingFields = [];
      if (!username) missingFields.push('username');
      if (!name) missingFields.push('name');
      if (!email) missingFields.push('email');
      if (!role) missingFields.push('role');

      if (missingFields.length > 0) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: `Required fields are missing: ${missingFields.join(', ')}`,
            missingFields
          })
        };
      }

      // Check if username exists (except for this user)
      if (username !== user.username) {
        const existingUser = await prismaClient.user.findFirst({
          where: {
            username,
            id: { not: userId }
          }
        });

        if (existingUser) {
          return {
            statusCode: 400,
            headers: corsHeaders,
            body: JSON.stringify({ message: 'Username already exists' })
          };
        }
      }

      // Prepare update data
      const updateData = {
        username,
        name,
        email,
        role,
        updatedAt: new Date()
      };

      // Only update password if provided
      if (password) {
        let hashedPassword;
        if (passwordUtils && passwordUtils.hashPassword) {
          hashedPassword = await passwordUtils.hashPassword(password);
        } else {
          // Fallback to SHA-256
          const crypto = require('node:crypto');
          hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
        }
        updateData.password = hashedPassword;
        updateData.passwordChangedAt = new Date();
      }

      // Update user
      const updatedUser = await prismaClient.user.update({
        where: { id: userId },
        data: updateData
      });

      // Remove password from response
      const { password: _, ...userWithoutPassword } = updatedUser;

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(userWithoutPassword)
      };
    }

    // DELETE /users-admin/:id - Delete user
    if (event.httpMethod === 'DELETE' && segments.length === 1) {
      const userId = segments[0];

      // Check if user exists
      const user = await prismaClient.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'User not found' })
        };
      }

      // Delete user
      await prismaClient.user.delete({
        where: { id: userId }
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'User deleted successfully' })
      };
    }

    // Method not allowed
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Method not allowed' })
    };

  } catch (error) {
    console.error('Error in users-admin function:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Failed to process request', error: error.message })
    };
  }
};

// Export the handler with optional authentication
// If requireAuth is available, use it; otherwise, export the handler directly
module.exports = { 
  handler: requireAuth ? requireAuth(adminHandler, { roles: ['admin'] }) : adminHandler
}; 