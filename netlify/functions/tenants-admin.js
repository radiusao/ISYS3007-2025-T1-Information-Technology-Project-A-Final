const { PrismaClient } = require("@prisma/client");
const prismaClient = new PrismaClient();

// Try to load auth utilities, but don't fail if they're not available
let requireAuth = null;
try {
  const authModule = require("./utils/auth");
  requireAuth = authModule.requireAuth;
} catch (error) {
  console.error("Auth utilities not loaded:", error.message);
}

const adminHandler = async (event, context) => {
  // CORS headers
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Content-Type": "application/json",
  };

  // Handle CORS preflight
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: "",
    };
  }

  const path = event.path.replace("/.netlify/functions/tenants-admin", "");
  const segments = path.split("/").filter(Boolean);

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
          body: JSON.stringify({ error: "Invalid JSON body" }),
        };
      }
    }

    // POST /tenants-admin - Create new tenant
    if (event.httpMethod === "POST" && segments.length === 0) {
      console.log("Create tenant request received");
      console.log("Create tenant request body:", body);

      const { mapMarker, ...tenantData } = body;

      // Check for required tenant fields
      const requiredTenantFields = [
        "tenantName",
        "category",
        "location",
        "description",
        "tenantLogo",
        "backgroundImage",
        "url",
      ];

      const missingFields = requiredTenantFields.filter(
        (field) => !tenantData[field]
      );

      if (missingFields.length > 0) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: `Required tenant fields are missing: ${missingFields.join(
              ", "
            )}`,
            missingFields,
          }),
        };
      }

      // Check if URL is already taken
      const existingTenant = await prismaClient.tenant.findFirst({
        where: { url: tenantData.url },
      });

      if (existingTenant) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ message: "URL slug is already taken" }),
        };
      }

      // Create tenant with nested map marker
      const tenant = await prismaClient.tenant.create({
        data: {
          ...tenantData,
          mapMarker: {
            create: {
              icon: mapMarker?.icon || "farmhouse",
              latitude: mapMarker?.latitude || -28.635784,
              longitude: mapMarker?.longitude || 153.553559,
              tooltipDirection: mapMarker?.tooltipDirection || "bottom",
              active: mapMarker?.active !== undefined ? mapMarker.active : true,
            },
          },
        },
        include: {
          mapMarker: true,
        },
      });

      return {
        statusCode: 201,
        headers: corsHeaders,
        body: JSON.stringify(tenant),
      };
    }

    // PUT /tenants-admin/:id - Update tenant
    if (event.httpMethod === "PUT" && segments.length === 1) {
      console.log("Update tenant request received");
      console.log("Update tenant request body:", body);

      const tenantId = segments[0];
      const { mapMarker, ...tenantData } = body;

      // Check if tenant exists
      const tenant = await prismaClient.tenant.findUnique({
        where: { id: tenantId },
        include: { mapMarker: true },
      });

      if (!tenant) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: "Tenant not found" }),
        };
      }

      // Check for required tenant fields
      const requiredTenantFields = [
        "tenantName",
        "category",
        "location",
        "description",
        "tenantLogo",
        "backgroundImage",
        "url",
      ];

      const missingFields = requiredTenantFields.filter(
        (field) => !tenantData[field]
      );

      if (missingFields.length > 0) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: `Required tenant fields are missing: ${missingFields.join(
              ", "
            )}`,
            missingFields,
          }),
        };
      }

      // Check if URL is already taken by another tenant
      if (tenantData.url !== tenant.url) {
        const existingTenant = await prismaClient.tenant.findFirst({
          where: {
            url: tenantData.url,
            id: { not: tenantId },
          },
        });

        if (existingTenant) {
          return {
            statusCode: 400,
            headers: corsHeaders,
            body: JSON.stringify({ message: "URL slug is already taken" }),
          };
        }
      }

      // Update tenant
      const updatedTenant = await prismaClient.tenant.update({
        where: { id: tenantId },
        data: {
          ...tenantData,
          // Update the map marker if it exists, create it otherwise
          mapMarker: tenant.mapMarker
            ? {
                update: {
                  icon: mapMarker?.icon || "farmhouse",
                  latitude: mapMarker?.latitude || -28.635784,
                  longitude: mapMarker?.longitude || 153.553559,
                  tooltipDirection: mapMarker?.tooltipDirection || "bottom",
                  active:
                    mapMarker?.active !== undefined ? mapMarker.active : true,
                },
              }
            : {
                create: {
                  icon: mapMarker?.icon || "farmhouse",
                  latitude: mapMarker?.latitude || -28.635784,
                  longitude: mapMarker?.longitude || 153.553559,
                  tooltipDirection: mapMarker?.tooltipDirection || "bottom",
                  active:
                    mapMarker?.active !== undefined ? mapMarker.active : true,
                },
              },
        },
        include: {
          mapMarker: true,
        },
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(updatedTenant),
      };
    }

    // DELETE /tenants-admin/:id - Delete tenant
    if (event.httpMethod === "DELETE" && segments.length === 1) {
      const tenantId = segments[0];

      // Check if tenant exists
      const tenant = await prismaClient.tenant.findUnique({
        where: { id: tenantId },
      });

      if (!tenant) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: "Tenant not found" }),
        };
      }

      // Delete the tenant (cascade will delete the map marker)
      await prismaClient.tenant.delete({
        where: { id: tenantId },
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Tenant deleted successfully" }),
      };
    }

    // Method not allowed
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  } catch (error) {
    console.error("Error in tenants-admin function:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({
        message: "Failed to process request",
        error: error.message,
      }),
    };
  }
};

// Export the handler with optional authentication
// If requireAuth is available, use it; otherwise, export the handler directly
module.exports = {
  handler: requireAuth
    ? requireAuth(adminHandler, { roles: ["admin"] })
    : adminHandler,
};
