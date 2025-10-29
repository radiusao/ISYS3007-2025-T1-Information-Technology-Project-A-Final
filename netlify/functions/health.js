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

  return {
    statusCode: 200,
    headers: corsHeaders,
    body: JSON.stringify({
      status: 'OK',
      message: 'The Farm API is running with split functions',
      timestamp: new Date().toISOString(),
      endpoints: [
        '/.netlify/functions/tours',
        '/.netlify/functions/tours-admin',
        '/.netlify/functions/tenants',
        '/.netlify/functions/tenants-admin',
        '/.netlify/functions/events',
        '/.netlify/functions/events-admin',
        '/.netlify/functions/mapmarkers',
        '/.netlify/functions/users',
        '/.netlify/functions/users-admin'
      ]
    })
  };
};

module.exports = { handler }; 