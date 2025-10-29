const prisma = require('@prisma/client').PrismaClient;
const prismaClient = new prisma();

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

  const path = event.path.replace('/.netlify/functions/events', '');
  const segments = path.split('/').filter(Boolean);

  try {
    // GET /events - Get all events
    if (event.httpMethod === 'GET' && segments.length === 0) {
      const category = event.queryStringParameters?.category;

      let events;

      if (category && category !== 'all') {
        // Filter by category
        events = await prismaClient.event.findMany({
          where: {
            category: category
          },
          orderBy: {
            createdAt: 'desc'
          }
        });
      } else {
        // Get all events
        events = await prismaClient.event.findMany({
          orderBy: {
            createdAt: 'desc'
          }
        });
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(events)
      };
    }

    // GET /events/url/:url - Get event by URL
    if (event.httpMethod === 'GET' && segments.length === 2 && segments[0] === 'url') {
      const urlParam = segments[1];

      // Try multiple formats to handle URL inconsistencies
      const possibleUrls = [
        urlParam,
        `/events/${urlParam}`,
        urlParam.startsWith('/events/') ? urlParam : `/events/${urlParam}`,
        urlParam.startsWith('/') ? urlParam : `/${urlParam}`
      ];

      console.log('Searching for event with possible URLs:', possibleUrls);

      // Find the event with any of the possible URL formats
      const eventData = await prismaClient.event.findFirst({
        where: {
          OR: possibleUrls.map(url => ({ url }))
        }
      });

      if (!eventData) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Event not found' })
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(eventData)
      };
    }

    // GET /events/:id - Get event by ID
    if (event.httpMethod === 'GET' && segments.length === 1) {
      const eventData = await prismaClient.event.findUnique({
        where: {
          id: segments[0]
        }
      });

      if (!eventData) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Event not found' })
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(eventData)
      };
    }

    // Method not allowed
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Method not allowed' })
    };

  } catch (error) {
    console.error('Error in events function:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to process request', message: error.message })
    };
  }
};

module.exports = { handler }; 