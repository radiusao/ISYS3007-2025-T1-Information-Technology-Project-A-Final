const { PrismaClient } = require('@prisma/client');
const prismaClient = new PrismaClient();

// Try to load auth utilities, but don't fail if they're not available
let requireAuth = null;
try {
  const authModule = require('./utils/auth');
  requireAuth = authModule.requireAuth;
} catch (error) {
  console.error('Auth utilities not loaded:', error.message);
}

const adminHandler = async (event, _context) => {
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

  const path = event.path.replace('/.netlify/functions/tours-admin', '');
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

    // POST /tours-admin - Create new tour
    if (event.httpMethod === 'POST' && segments.length === 0) {
      console.log('Create tour request received');
      console.log('Create tour request body:', body);

      // Check for required tour fields
      const requiredTourFields = [
        'title', 'duration', 'price', 'time', 'maxParticipants',
        'ageRequirement', 'backgroundImage', 'description', 'url'
      ];

      const missingFields = requiredTourFields.filter(field => !body[field]);

      if (missingFields.length > 0) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: `Required tour fields are missing: ${missingFields.join(', ')}`,
            missingFields
          })
        };
      }

      // Check if URL is already taken
      const existingTour = await prismaClient.tour.findFirst({
        where: { url: body.url }
      });

      if (existingTour) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'URL slug is already taken' })
        };
      }

      // Prepare data for creation, ensuring price is a string
      const createData = { ...body };

      // Convert price to string if it's not already
      if (typeof createData.price !== 'string') {
        createData.price = String(createData.price);
      }

      // Create tour
      const tour = await prismaClient.tour.create({
        data: createData
      });

      return {
        statusCode: 201,
        headers: corsHeaders,
        body: JSON.stringify(tour)
      };
    }

    // PUT /tours-admin/:id - Update tour
    if (event.httpMethod === 'PUT' && segments.length === 1) {
      console.log('Update tour request received');
      console.log('Update tour request body:', body);

      const tourId = segments[0];

      // Check if tour exists
      const tour = await prismaClient.tour.findUnique({
        where: { id: tourId }
      });

      if (!tour) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Tour not found' })
        };
      }

      // Check for required tour fields
      const requiredTourFields = [
        'title', 'duration', 'price', 'time', 'maxParticipants',
        'ageRequirement', 'backgroundImage', 'description', 'url'
      ];

      const missingFields = requiredTourFields.filter(field => !body[field]);

      if (missingFields.length > 0) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: `Required tour fields are missing: ${missingFields.join(', ')}`,
            missingFields
          })
        };
      }

      // Check if URL is already taken by another tour
      if (body.url !== tour.url) {
        const existingTour = await prismaClient.tour.findFirst({
          where: {
            url: body.url,
            id: { not: tourId }
          }
        });

        if (existingTour) {
          return {
            statusCode: 400,
            headers: corsHeaders,
            body: JSON.stringify({ message: 'URL slug is already taken' })
          };
        }
      }

      // Prepare data for update, ensuring price is a string
      const updateData = { ...body };

      // Convert price to string if it's not already
      if (typeof updateData.price !== 'string') {
        updateData.price = String(updateData.price);
      }

      // Update tour
      const updatedTour = await prismaClient.tour.update({
        where: { id: tourId },
        data: updateData
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(updatedTour)
      };
    }

    // DELETE /tours-admin/:id - Delete tour
    if (event.httpMethod === 'DELETE' && segments.length === 1) {
      const tourId = segments[0];

      // Check if tour exists
      const tour = await prismaClient.tour.findUnique({
        where: { id: tourId }
      });

      if (!tour) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Tour not found' })
        };
      }

      // Delete the tour
      await prismaClient.tour.delete({
        where: { id: tourId }
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'Tour deleted successfully' })
      };
    }

    // Method not allowed
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Method not allowed' })
    };

  } catch (error) {
    console.error('Error in tours-admin function:', error);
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