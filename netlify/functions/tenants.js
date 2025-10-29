const { PrismaClient } = require('@prisma/client');
const prismaClient = new PrismaClient();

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

  const path = event.path.replace('/.netlify/functions/tenants', '');
  const segments = path.split('/').filter(Boolean);

  try {
    // GET /tenants - Get all tenants
    if (event.httpMethod === 'GET' && segments.length === 0) {
      const category = event.queryStringParameters?.category;
      const searchTerm = event.queryStringParameters?.search;

      let tenants;

      if (searchTerm) {
        // Search in tenantName and description
        tenants = await prismaClient.tenant.findMany({
          where: {
            OR: [
              { tenantName: { contains: searchTerm, mode: 'insensitive' } },
              { description: { contains: searchTerm, mode: 'insensitive' } }
            ]
          },
          orderBy: {
            createdAt: 'desc'
          },
          include: { mapMarker: true }
        });
      } else if (category && category !== 'all') {
        // Filter by category
        tenants = await prismaClient.tenant.findMany({
          where: {
            category: category
          },
          orderBy: {
            createdAt: 'desc'
          },
          include: { mapMarker: true }
        });
      } else {
        // Get all tenants
        tenants = await prismaClient.tenant.findMany({
          orderBy: {
            createdAt: 'desc'
          },
          include: { mapMarker: true }
        });
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(tenants)
      };
    }

    // GET /tenants/url/:url - Get tenant by URL
    if (event.httpMethod === 'GET' && segments.length === 2 && segments[0] === 'url') {
      const urlParam = segments[1];

      // Try multiple formats to handle URL inconsistencies
      const possibleUrls = [
        urlParam,
        `/makers/${urlParam}`,
        urlParam.startsWith('/makers/') ? urlParam : `/makers/${urlParam}`,
        urlParam.startsWith('/') ? urlParam : `/${urlParam}`
      ];

      console.log('Searching for tenant with possible URLs:', possibleUrls);

      // Find the tenant with any of the possible URL formats
      const tenant = await prismaClient.tenant.findFirst({
        where: {
          OR: possibleUrls.map(url => ({ url }))
        },
        include: {
          mapMarker: true
        }
      });

      if (!tenant) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Tenant not found' })
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(tenant)
      };
    }

    // GET /tenants/:id - Get tenant by ID
    if (event.httpMethod === 'GET' && segments.length === 1) {
      const tenant = await prismaClient.tenant.findUnique({
        where: {
          id: segments[0]
        },
        include: {
          mapMarker: true
        }
      });

      if (!tenant) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Tenant not found' })
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(tenant)
      };
    }

    // Method not allowed
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Method not allowed' })
    };

  } catch (error) {
    console.error('Error in tenants function:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to process request', message: error.message })
    };
  }
};

module.exports = { handler }; 