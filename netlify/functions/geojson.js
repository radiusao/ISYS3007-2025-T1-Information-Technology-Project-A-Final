// netlify/functions/geojson.js - Update to handle label properties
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

  const path = event.path.replace('/.netlify/functions/geojson', '');
  const segments = path.split('/').filter(Boolean);

  try {
    // GET /geojson - Get all active GeoJSON areas
    if (event.httpMethod === 'GET' && segments.length === 0) {
      console.log('Get all active GeoJSON areas request received');

      const areas = await prismaClient.geoJSONArea.findMany({
        where: { active: true },
        orderBy: { createdAt: 'desc' }
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(areas)
      };
    }

    // GET /geojson/all - Get all GeoJSON areas (including inactive)
    if (event.httpMethod === 'GET' && segments.length === 1 && segments[0] === 'all') {
      console.log('Get all GeoJSON areas request received');

      const areas = await prismaClient.geoJSONArea.findMany({
        orderBy: { createdAt: 'desc' }
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(areas)
      };
    }

    // GET /geojson/:id - Get specific GeoJSON area by ID
    if (event.httpMethod === 'GET' && segments.length === 1) {
      const areaId = segments[0];
      console.log(`Get GeoJSON area ${areaId} request received`);

      const area = await prismaClient.geoJSONArea.findUnique({
        where: { id: areaId }
      });

      if (!area) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'GeoJSON area not found' })
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(area)
      };
    }

    // Method not allowed
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Method not allowed' })
    };

  } catch (error) {
    console.error('Error in geojson function:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to process request', message: error.message })
    };
  } finally {
    await prismaClient.$disconnect();
  }
};

module.exports = { handler };