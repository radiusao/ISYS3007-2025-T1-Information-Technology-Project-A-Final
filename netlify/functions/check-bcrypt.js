const handler = async (event, context) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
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

  const diagnostics = {
    bcryptAvailable: false,
    bcryptError: null,
    passwordUtilsAvailable: false,
    passwordUtilsError: null,
    testPassword: null
  };

  // Check if bcrypt is available
  try {
    const bcrypt = require('bcrypt');
    diagnostics.bcryptAvailable = true;
    
    // Try to hash a test password
    const testHash = await bcrypt.hash('test123', 10);
    diagnostics.testPassword = {
      hash: testHash,
      verified: await bcrypt.compare('test123', testHash)
    };
  } catch (error) {
    diagnostics.bcryptError = error.message;
  }

  // Check if password utils are available
  try {
    const passwordUtils = require('./utils/password-safe');
    diagnostics.passwordUtilsAvailable = true;
    diagnostics.passwordUtilsFunctions = Object.keys(passwordUtils);
  } catch (error) {
    diagnostics.passwordUtilsError = error.message;
  }

  return {
    statusCode: 200,
    headers: corsHeaders,
    body: JSON.stringify(diagnostics, null, 2)
  };
};

module.exports = { handler }; 