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

  const path = event.path.replace('/.netlify/functions/events-admin', '');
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

    // POST /events-admin - Create new event
    if (event.httpMethod === 'POST' && segments.length === 0) {
      console.log('Create event request received');
      console.log('Create event request body:', body);

      // Check for required event fields
      const requiredEventFields = [
        'title', 'date', 'hourStart', 'hourEnd', 'emoji',
        'img', 'url', 'category', 'description', 'price'
      ];

      const missingFields = requiredEventFields.filter(field => !body[field]);

      if (missingFields.length > 0) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: `Required event fields are missing: ${missingFields.join(', ')}`,
            missingFields
          })
        };
      }

      // Check if URL is already taken
      const existingEvent = await prismaClient.event.findFirst({
        where: { url: body.url }
      });

      if (existingEvent) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'URL slug is already taken' })
        };
      }

      // Create event
      const eventData = await prismaClient.event.create({
        data: body
      });

      return {
        statusCode: 201,
        headers: corsHeaders,
        body: JSON.stringify(eventData)
      };
    }

    // PUT /events-admin/:id - Update event
    if (event.httpMethod === 'PUT' && segments.length === 1) {
      console.log('Update event request received');
      console.log('Update event request body:', body);

      const eventId = segments[0];

      // Check if event exists
      const eventData = await prismaClient.event.findUnique({
        where: { id: eventId }
      });

      if (!eventData) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Event not found' })
        };
      }

      // Check for required event fields
      const requiredEventFields = [
        'title', 'date', 'hourStart', 'hourEnd', 'emoji',
        'img', 'url', 'category', 'description', 'price'
      ];

      const missingFields = requiredEventFields.filter(field => !body[field]);

      if (missingFields.length > 0) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: `Required event fields are missing: ${missingFields.join(', ')}`,
            missingFields
          })
        };
      }

      // Check if URL is already taken by another event
      if (body.url !== eventData.url) {
        const existingEvent = await prismaClient.event.findFirst({
          where: {
            url: body.url,
            id: { not: eventId }
          }
        });

        if (existingEvent) {
          return {
            statusCode: 400,
            headers: corsHeaders,
            body: JSON.stringify({ message: 'URL slug is already taken' })
          };
        }
      }

      // Update event
      const updatedEvent = await prismaClient.event.update({
        where: { id: eventId },
        data: body
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(updatedEvent)
      };
    }

    // DELETE /events-admin/:id - Delete event
    if (event.httpMethod === 'DELETE' && segments.length === 1) {
      const eventId = segments[0];

      // Check if event exists
      const eventData = await prismaClient.event.findUnique({
        where: { id: eventId }
      });

      if (!eventData) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Event not found' })
        };
      }

      // Delete the event
      await prismaClient.event.delete({
        where: { id: eventId }
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'Event deleted successfully' })
      };
    }

    // Method not allowed
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Method not allowed' })
    };

  } catch (error) {
    console.error('Error in events-admin function:', error);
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