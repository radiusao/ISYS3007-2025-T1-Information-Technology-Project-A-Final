const { PrismaClient } = require('@prisma/client');
const prismaClient = new PrismaClient();
const fs = require('fs').promises;
const path = require('path');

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

  const urlPath = event.path.replace('/.netlify/functions/mapmarkers', '');
  const segments = urlPath.split('/').filter(Boolean);

  try {
    // GET /mapmarkers - Get all map markers
    if (event.httpMethod === 'GET' && segments.length === 0) {
      const mapMarkers = await prismaClient.mapMarker.findMany();
      
      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(mapMarkers)
      };
    }

    // GET /mapmarkers/icons - Get all available icon filenames
    if (event.httpMethod === 'GET' && segments.length === 1 && segments[0] === 'icons') {
      try {
        const iconsDir = path.join(process.cwd(), 'public/src/assets/icons');
        const files = await fs.readdir(iconsDir);
        const icons = files
          .filter((file) => file.endsWith('.svg'))
          .map((file) => ({
            value: path.parse(file).name,
            label: path.parse(file).name.charAt(0).toUpperCase() + path.parse(file).name.slice(1),
            url: `/src/assets/icons/${file}`,
          }));
        
        return {
          statusCode: 200,
          headers: corsHeaders,
          body: JSON.stringify(icons)
        };
      } catch (error) {
        console.error('Error fetching icons:', error);
        return {
          statusCode: 500,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Failed to fetch icons' })
        };
      }
    }

    // Method not allowed
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Method not allowed' })
    };

  } catch (error) {
    console.error('Error in mapmarkers function:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to process request', message: error.message })
    };
  }
};

module.exports = { handler }; 