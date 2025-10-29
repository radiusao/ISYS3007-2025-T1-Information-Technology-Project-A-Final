const { PrismaClient } = require('@prisma/client');
const prismaClient = new PrismaClient();

// Try to load JWT utilities, but don't fail if they're not available
let jwtUtils = null;
let authUtils = null;
let passwordUtils = null;

try {
  jwtUtils = require('./utils/jwt');
  authUtils = require('./utils/auth');
} catch (error) {
  console.error('JWT utilities not loaded:', error.message);
}

try {
  passwordUtils = require('./utils/password-safe');
} catch (error) {
  console.error('Password utilities not loaded:', error.message);
}

const handler = async (event, context) => {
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

  const path = event.path.replace('/.netlify/functions/users', '');
  const segments = path.split('/').filter(Boolean);

  try {
    // Parse body for POST requests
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

    // POST /users/login - User login
    if (event.httpMethod === 'POST' && segments.length === 1 && segments[0] === 'login') {
      console.log('Login request received');

      const { username, password } = body;

      if (!username || !password) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Username and password are required' })
        };
      }

      console.log(`Attempting login for user: ${username}`);

      // Find the user
      const user = await prismaClient.user.findFirst({
        where: {
          username: username
        }
      });

      if (!user) {
        return {
          statusCode: 401,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Invalid username or password' })
        };
      }

      // Check if account is locked
      if (passwordUtils && passwordUtils.isAccountLocked && passwordUtils.isAccountLocked(user.lockedUntil)) {
        const lockoutMinutes = Math.ceil((new Date(user.lockedUntil) - new Date()) / 60000);
        return {
          statusCode: 423,
          headers: corsHeaders,
          body: JSON.stringify({ 
            message: `Account is locked. Please try again in ${lockoutMinutes} minutes.`,
            lockedUntil: user.lockedUntil
          })
        };
      }

      // Verify password
      let isValidPassword = false;
      if (passwordUtils && passwordUtils.verifyPassword) {
        isValidPassword = await passwordUtils.verifyPassword(password, user.password);
      } else {
        // Fallback to SHA-256 for legacy support
        const crypto = require('node:crypto');
        const hashedInputPassword = crypto.createHash('sha256').update(password).digest('hex');
        isValidPassword = user.password === hashedInputPassword;
      }

      if (!isValidPassword) {
        // Handle failed login attempt
        if (passwordUtils && passwordUtils.shouldLockAccount && passwordUtils.getLockoutEndTime) {
          const failedAttempts = user.failedLoginAttempts + 1;
          const updateData = {
            failedLoginAttempts: failedAttempts,
            lastFailedLogin: new Date()
          };
          
          // Lock account if too many failed attempts
          if (passwordUtils.shouldLockAccount(failedAttempts)) {
            updateData.lockedUntil = passwordUtils.getLockoutEndTime();
          }
          
          await prismaClient.user.update({
            where: { id: user.id },
            data: updateData
          });
          
          if (passwordUtils.shouldLockAccount(failedAttempts)) {
            return {
              statusCode: 423,
              headers: corsHeaders,
              body: JSON.stringify({ 
                message: 'Account has been locked due to too many failed login attempts. Please try again later.',
                lockedUntil: updateData.lockedUntil
              })
            };
          }
          
          return {
            statusCode: 401,
            headers: corsHeaders,
            body: JSON.stringify({ 
              message: 'Invalid username or password',
              remainingAttempts: passwordUtils.MAX_LOGIN_ATTEMPTS - failedAttempts
            })
          };
        }
        
        return {
          statusCode: 401,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Invalid username or password' })
        };
      }

      // Successful login - reset failed attempts and update last login
      await prismaClient.user.update({
        where: { id: user.id },
        data: { 
          lastLogin: new Date(),
          failedLoginAttempts: 0,
          lastFailedLogin: null
        }
      });

      // Remove sensitive fields from response
      const { 
        password: _, 
        resetToken: __,
        resetTokenExpiry: ___,
        failedLoginAttempts: ____,
        lockedUntil: _____,
        lastFailedLogin: ______,
        ...userWithoutSensitiveData 
      } = user;

      // Prepare response
      const response = {
        message: 'Login successful',
        user: userWithoutSensitiveData,
        token: `dummy-token-${Date.now()}` // Keep for backward compatibility
      };

      // Try to generate JWT tokens if utilities are available
      if (jwtUtils && jwtUtils.generateAccessToken && jwtUtils.generateRefreshToken) {
        try {
          response.accessToken = jwtUtils.generateAccessToken(user);
          response.refreshToken = jwtUtils.generateRefreshToken(user);
          response.expiresIn = 900; // 15 minutes in seconds
        } catch (jwtError) {
          console.error('JWT generation failed:', jwtError);
          // Continue without JWT tokens
        }
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(response)
      };
    }

    // POST /users/password-reset-request - Request password reset
    if (event.httpMethod === 'POST' && segments.length === 1 && segments[0] === 'password-reset-request') {
      const { email } = body;

      if (!email) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Email is required' })
        };
      }

      // Find user by email
      const user = await prismaClient.user.findUnique({
        where: { email }
      });

      // Don't reveal if email exists or not for security
      if (!user) {
        return {
          statusCode: 200,
          headers: corsHeaders,
          body: JSON.stringify({ 
            message: 'If the email exists in our system, a password reset link has been sent.' 
          })
        };
      }

      if (passwordUtils && passwordUtils.generateResetToken && passwordUtils.getResetTokenExpiry) {
        // Generate reset token
        const resetToken = passwordUtils.generateResetToken();
        const resetTokenExpiry = passwordUtils.getResetTokenExpiry();

        // Save token to database
        await prismaClient.user.update({
          where: { id: user.id },
          data: {
            resetToken,
            resetTokenExpiry
          }
        });

        // In a real application, you would send an email here
        console.log(`Password reset token for ${email}: ${resetToken}`);
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ 
          message: 'If the email exists in our system, a password reset link has been sent.' 
        })
      };
    }

    // POST /users/password-reset - Reset password with token
    if (event.httpMethod === 'POST' && segments.length === 1 && segments[0] === 'password-reset') {
      const { token, newPassword } = body;

      if (!token || !newPassword) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Token and new password are required' })
        };
      }

      // Find user with valid token
      const user = await prismaClient.user.findFirst({
        where: {
          resetToken: token,
          resetTokenExpiry: {
            gt: new Date()
          }
        }
      });

      if (!user) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Invalid or expired reset token' })
        };
      }

      // Hash new password
      let hashedPassword;
      if (passwordUtils && passwordUtils.hashPassword) {
        hashedPassword = await passwordUtils.hashPassword(newPassword);
      } else {
        // Fallback to SHA-256
        const crypto = require('node:crypto');
        hashedPassword = crypto.createHash('sha256').update(newPassword).digest('hex');
      }

      // Update password and clear reset token
      await prismaClient.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword,
          passwordChangedAt: new Date(),
          resetToken: null,
          resetTokenExpiry: null,
          failedLoginAttempts: 0,
          lockedUntil: null
        }
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'Password has been reset successfully' })
      };
    }

    // POST /users/refresh - Refresh access token
    if (event.httpMethod === 'POST' && segments.length === 1 && segments[0] === 'refresh') {
      console.log('Token refresh request received');

      if (!jwtUtils || !jwtUtils.verifyRefreshToken || !jwtUtils.generateAccessToken) {
        return {
          statusCode: 503,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'JWT functionality not available' })
        };
      }

      const { refreshToken } = body;

      if (!refreshToken) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Refresh token is required' })
        };
      }

      // Verify refresh token
      const decoded = jwtUtils.verifyRefreshToken(refreshToken);
      
      if (!decoded) {
        return {
          statusCode: 401,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Invalid or expired refresh token' })
        };
      }

      // Get user from database
      const user = await prismaClient.user.findUnique({
        where: { id: decoded.sub }
      });

      if (!user) {
        return {
          statusCode: 401,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'User not found' })
        };
      }

      // Generate new access token
      const accessToken = jwtUtils.generateAccessToken(user);

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
          accessToken,
          expiresIn: 900 // 15 minutes in seconds
        })
      };
    }

    // GET /users/me - Get current user info (requires authentication)
    if (event.httpMethod === 'GET' && segments.length === 1 && segments[0] === 'me') {
      if (!authUtils || !authUtils.authenticateRequest) {
        return {
          statusCode: 503,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Authentication functionality not available' })
        };
      }

      const authResult = authUtils.authenticateRequest(event);

      if (!authResult.isAuthenticated) {
        return {
          statusCode: 401,
          headers: corsHeaders,
          body: JSON.stringify({ message: authResult.error })
        };
      }

      const user = await prismaClient.user.findUnique({
        where: { id: authResult.user.id },
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true
        }
      });

      if (!user) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'User not found' })
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(user)
      };
    }

    // GET /users - Get all users
    if (event.httpMethod === 'GET' && segments.length === 0) {
      // In a real app, you would validate authentication here
      const users = await prismaClient.user.findMany({
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true,
          // Don't include password
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(users)
      };
    }

    // GET /users/:id - Get user by ID
    if (event.httpMethod === 'GET' && segments.length === 1) {
      const user = await prismaClient.user.findUnique({
        where: { id: segments[0] },
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true,
          // Don't include password
        }
      });

      if (!user) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'User not found' })
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(user)
      };
    }

    // Method not allowed
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Method not allowed' })
    };

  } catch (error) {
    console.error('Error in users function:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Failed to process request', error: error.message })
    };
  }
};

module.exports = { handler }; 