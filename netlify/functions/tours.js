const prisma = require('@prisma/client').PrismaClient;
const prismaClient = new prisma();

const handler = async (event, _context) => {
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

  const path = event.path.replace('/.netlify/functions/tours', '');
  const segments = path.split('/').filter(Boolean);

  try {
    // GET /tours - Get all tours
    if (event.httpMethod === 'GET' && segments.length === 0) {
      const category = event.queryStringParameters?.category;

      let tours;

      if (category && category !== 'all') {
        // Filter by category (special/featured)
        if (category === 'special') {
          tours = await prismaClient.tour.findMany({
            where: { special: true },
            orderBy: { createdAt: 'desc' }
          });
        } else if (category === 'featured') {
          tours = await prismaClient.tour.findMany({
            where: { featuredTour: true },
            orderBy: { createdAt: 'desc' }
          });
        } else {
          // Generic category filtering can be added here
          tours = await prismaClient.tour.findMany({
            orderBy: { createdAt: 'desc' }
          });
        }
      } else {
        // Get all tours
        tours = await prismaClient.tour.findMany({
          orderBy: { createdAt: 'desc' }
        });
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(tours)
      };
    }

    // GET /tours/url/:url - Get tour by URL
    if (event.httpMethod === 'GET' && segments.length === 2 && segments[0] === 'url') {
      const urlParam = segments[1];

      // Try multiple formats to handle URL inconsistencies
      const possibleUrls = [
        urlParam,
        `/tours/${urlParam}`,
        urlParam.startsWith('/tours/') ? urlParam : `/tours/${urlParam}`,
        urlParam.startsWith('/') ? urlParam : `/${urlParam}`
      ];

      console.log('Searching for tour with possible URLs:', possibleUrls);

      // Find the tour with any of the possible URL formats
      const tour = await prismaClient.tour.findFirst({
        where: {
          OR: possibleUrls.map(url => ({ url }))
        }
      });

      if (!tour) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Tour not found' })
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(tour)
      };
    }

    // GET /tours/id/:id - Get tour by ID
    if (event.httpMethod === 'GET' && segments.length === 2 && segments[0] === 'id') {
      const tour = await prismaClient.tour.findUnique({
        where: {
          id: segments[1]
        }
      });

      if (!tour) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Tour not found' })
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(tour)
      };
    }

    // GET /tours/:id - Get tour by ID (alternative route)
    if (event.httpMethod === 'GET' && segments.length === 1) {
      const tour = await prismaClient.tour.findUnique({
        where: {
          id: segments[0]
        }
      });

      if (!tour) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Tour not found' })
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(tour)
      };
    }

    // Method not allowed
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Method not allowed' })
    };

  } catch (error) {
    console.error('Error in tours function:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to process request', message: error.message })
    };
  }
};

module.exports = { handler }; 