const { PrismaClient } = require("@prisma/client");
const prismaClient = new PrismaClient();

// Try to load auth utilities
let authUtils = null;
try {
  authUtils = require("./utils/auth");
} catch (error) {
  console.error("Auth utilities not loaded:", error.message);
}

// Validate label properties
function validateLabelProperties(properties) {
  const errors = [];

  // Validate label coordinates if custom position is used
  if (properties.useCustomPosition) {
    if (
      typeof properties.labelLatitude !== "number" ||
      properties.labelLatitude < -90 ||
      properties.labelLatitude > 90
    ) {
      errors.push(
        "labelLatitude must be a number between -90 and 90 when using custom position"
      );
    }
    if (
      typeof properties.labelLongitude !== "number" ||
      properties.labelLongitude < -180 ||
      properties.labelLongitude > 180
    ) {
      errors.push(
        "labelLongitude must be a number between -180 and 180 when using custom position"
      );
    }
  }

  // Validate label size
  if (
    properties.labelSize &&
    !["small", "medium", "large"].includes(properties.labelSize)
  ) {
    errors.push("labelSize must be one of: small, medium, large");
  }

  // Validate zoom level
  if (
    properties.minZoomLabel &&
    (typeof properties.minZoomLabel !== "number" ||
      properties.minZoomLabel < 15 ||
      properties.minZoomLabel > 21)
  ) {
    errors.push("minZoomLabel must be a number between 15 and 21");
  }

  // Validate colors (hex format)
  const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
  if (properties.labelColor && !hexColorRegex.test(properties.labelColor)) {
    errors.push("labelColor must be a valid hex color (e.g., #000000)");
  }

  return errors;
}

// Validate GeoJSON feature with label properties
function validateFeatureWithLabels(feature, index) {
  const errors = [];

  if (!feature || typeof feature !== "object") {
    errors.push(`Feature at index ${index} is not an object`);
    return errors;
  }

  if (feature.type !== "Feature") {
    errors.push(`Feature at index ${index} must have type "Feature"`);
  }

  if (!feature.geometry || typeof feature.geometry !== "object") {
    errors.push(`Feature at index ${index} is missing geometry`);
  }

  if (!feature.properties || typeof feature.properties !== "object") {
    // Auto-fix missing properties
    feature.properties = {
      name: "Unnamed Area",
      description: "",
      type: "general",
      showLabel: true,
      labelSize: "medium",
      labelColor: "#000000",
      minZoomLabel: 19,
      useCustomPosition: false,
    };
  } else {
    // Validate label properties
    const labelErrors = validateLabelProperties(feature.properties);
    errors.push(...labelErrors);

    // Set defaults for missing label properties
    if (feature.properties.showLabel === undefined) {
      feature.properties.showLabel = true;
    }
    if (!feature.properties.labelSize) {
      feature.properties.labelSize = "medium";
    }
    if (!feature.properties.labelColor) {
      feature.properties.labelColor = "#000000";
    }
    if (!feature.properties.minZoomLabel) {
      feature.properties.minZoomLabel = 19;
    }
    if (feature.properties.useCustomPosition === undefined) {
      feature.properties.useCustomPosition = false;
    }
  }

  return errors;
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

  const path = event.path.replace("/.netlify/functions/geojson-admin", "");
  const segments = path.split("/").filter(Boolean);

  try {
    // Parse body for POST and PUT requests
    let body = {};
    if (event.body) {
      try {
        body = JSON.parse(event.body);
        console.log("Received body:", JSON.stringify(body, null, 2));
      } catch (e) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ error: "Invalid JSON body" }),
        };
      }
    }

    // POST /geojson-admin - Create/Update GeoJSON data with label support
    if (event.httpMethod === "POST" && segments.length === 0) {
      console.log("Create/Update GeoJSON request received");
      console.log("Full body structure:", JSON.stringify(body, null, 2));

      if (!body || typeof body !== "object") {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: "Request body must be an object",
            received: typeof body,
            body: body,
          }),
        };
      }

      // Check if the GeoJSON is nested in a data property or similar
      let geoJsonData = null;

      // Handle different possible structures - CHECK IN ORDER OF PRIORITY
      if (body.type === "FeatureCollection" && body.features) {
        console.log("Body is directly a FeatureCollection");
        geoJsonData = body;
      } else if (body.data && body.geoJsonData.type === "FeatureCollection") {
        console.log("Found GeoJSON in body.data");
        geoJsonData = body.data;
      } else if (
        body.geoJsonData &&
        body.geoJsonData.type === "FeatureCollection"
      ) {
        console.log("Found GeoJSON in body.geoJsonData");
        geoJsonData = body.geoJsonData;
      } else if (body.features && Array.isArray(body.features)) {
        console.log(
          "Found features array directly in body, assuming FeatureCollection"
        );
        geoJsonData = {
          type: "FeatureCollection",
          features: body.features,
          name: body.name,
          description: body.description,
        };
      } else {
        // Last resort - if nothing matches, log what we got
        console.log("Unable to detect GeoJSON structure:", {
          bodyType: body.type,
          hasFeatures: !!body.features,
          hasData: !!body.data,
          hasGeoJsonData: !!body.geoJsonData,
          bodyKeys: Object.keys(body),
        });

        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: "Unable to detect valid GeoJSON structure.",
            receivedType: body.type,
            receivedKeys: Object.keys(body),
            expectedStructure: "FeatureCollection with features array",
          }),
        };
      }

      console.log("Processing GeoJSON data:", {
        type: geoJsonData.type,
        hasFeatures: Array.isArray(geoJsonData.features),
        featuresCount: geoJsonData.features ? geoJsonData.features.length : 0,
      });

      // Validate the final geoJsonData
      if (!geoJsonData || geoJsonData.type !== "FeatureCollection") {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: "Invalid GeoJSON structure. Must be a FeatureCollection.",
            receivedType: geoJsonData ? geoJsonData.type : "null",
            receivedStructure: geoJsonData ? Object.keys(geoJsonData) : [],
            originalBodyType: body.type,
            originalBodyKeys: Object.keys(body),
          }),
        };
      }

      if (!Array.isArray(geoJsonData.features)) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: "Features must be an array",
            receivedFeatures: typeof geoJsonData.features,
            featuresValue: geoJsonData.features,
            geoJsonKeys: Object.keys(geoJsonData),
          }),
        };
      }

      // Validate each feature with label properties
      const allErrors = [];
      for (let i = 0; i < geoJsonData.features.length; i++) {
        const feature = geoJsonData.features[i];
        const featureErrors = validateFeatureWithLabels(feature, i);
        allErrors.push(...featureErrors);

        // Clean up any legacy properties we no longer want
        if (feature.properties) {
          // Remove labelBackgroundColor from all features
          delete feature.properties.labelBackgroundColor;

          // Ensure fillColor matches color for consistency
          if (feature.properties.color && !feature.properties.fillColor) {
            feature.properties.fillColor = feature.properties.color;
          }
        }
      }

      if (allErrors.length > 0) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({
            message: "Validation errors found",
            errors: allErrors,
          }),
        };
      }

      try {
        // Deactivate previous records
        await prismaClient.geoJSONArea.updateMany({
          where: { active: true },
          data: { active: false },
        });

        // Create new record with label properties
        const newGeoJsonRecord = await prismaClient.geoJSONArea.create({
          data: {
            name: geoJsonData.name || body.name || "Farm Areas",
            description:
              geoJsonData.description ||
              body.description ||
              "Map areas and boundaries with labels",
            geoJsonData: geoJsonData, // Use the processed geoJsonData
            type: "general",
            active: true,
          },
        });

        console.log("Successfully saved GeoJSON record:", newGeoJsonRecord.id);

        return {
          statusCode: 201,
          headers: corsHeaders,
          body: JSON.stringify({
            success: true,
            id: newGeoJsonRecord.id,
            featuresCount: geoJsonData.features.length,
            message: "GeoJSON data with labels saved successfully",
          }),
        };
      } catch (dbError) {
        console.error("Database error:", dbError);
        return {
          statusCode: 500,
          headers: corsHeaders,
          body: JSON.stringify({
            message: "Failed to save GeoJSON data to database",
            error: dbError.message,
          }),
        };
      }
    }

    // PUT /geojson-admin/:id - Update specific GeoJSON area with label support
    if (event.httpMethod === "PUT" && segments.length === 1) {
      console.log("Update specific GeoJSON request received");
      const areaId = segments[0];
      if (body.geoJsonData && body.geoJsonData.features) {
        for (const feature of body.geoJsonData.features) {
          if (feature.properties?.hasMakerPage) {
            const makerData = feature.properties.makerPageData;

            // Validate required maker page fields
            if (
              !makerData ||
              !makerData.tenantLogo ||
              !makerData.category ||
              !makerData.location ||
              !makerData.backgroundImage ||
              !makerData.url
            ) {
              return {
                statusCode: 400,
                headers: corsHeaders,
                body: JSON.stringify({
                  message:
                    "Zone with maker page is missing required fields: tenantLogo, category, location, backgroundImage, url",
                  feature: feature.properties?.name,
                }),
              };
            }

            // Validate URL uniqueness across zones
            const existingZoneWithUrl = body.geoJsonData.features.find(
              (f) =>
                f !== feature &&
                f.properties?.hasMakerPage &&
                f.properties?.makerPageData?.url === makerData.url
            );

            if (existingZoneWithUrl) {
              return {
                statusCode: 400,
                headers: corsHeaders,
                body: JSON.stringify({
                  message: `URL slug "${makerData.url}" is already used by another zone`,
                  conflictingZones: [
                    feature.properties?.name,
                    existingZoneWithUrl.properties?.name,
                  ],
                }),
              };
            }
          }
        }
      }
      // Check if area exists
      const existingArea = await prismaClient.geoJSONArea.findUnique({
        where: { id: areaId },
      });

      if (!existingArea) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: "GeoJSON area not found" }),
        };
      }

      // Validate GeoJSON structure if geoJsonData is being updated
      if (body.geoJsonData) {
        if (
          body.geoJsonData.type !== "FeatureCollection" ||
          !Array.isArray(body.geoJsonData.features)
        ) {
          return {
            statusCode: 400,
            headers: corsHeaders,
            body: JSON.stringify({
              message:
                "Invalid GeoJSON structure. Must be a FeatureCollection with features array.",
            }),
          };
        }

        // Validate features with label properties
        const allErrors = [];
        for (let i = 0; i < body.geoJsonData.features.length; i++) {
          const feature = body.geoJsonData.features[i];
          const featureErrors = validateFeatureWithLabels(feature, i);
          allErrors.push(...featureErrors);

          // Clean up any legacy properties
          if (feature.properties) {
            delete feature.properties.labelBackgroundColor;

            // Ensure fillColor matches color
            if (feature.properties.color && !feature.properties.fillColor) {
              feature.properties.fillColor = feature.properties.color;
            }
          }
        }
      }

      // Update the area
      const updatedArea = await prismaClient.geoJSONArea.update({
        where: { id: areaId },
        data: {
          name: body.name || existingArea.name,
          description: body.description || existingArea.description,
          geoJsonData: body.geoJsonData || existingArea.geoJsonData,
          type: body.type || existingArea.type,
          active: body.active !== undefined ? body.active : existingArea.active,
        },
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
          success: true,
          data: updatedArea,
          message: "GeoJSON area with labels updated successfully",
        }),
      };
    }

    // GET /geojson-admin - Get all GeoJSON areas (admin view)
    if (event.httpMethod === "GET" && segments.length === 0) {
      console.log("Get all GeoJSON areas (admin) request received");

      const areas = await prismaClient.geoJSONArea.findMany({
        orderBy: { createdAt: "desc" },
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(areas),
      };
    }

    // GET /geojson-admin/:id - Get specific GeoJSON area (admin view)
    if (event.httpMethod === "GET" && segments.length === 1) {
      const areaId = segments[0];
      console.log(`Get GeoJSON area ${areaId} (admin) request received`);

      const area = await prismaClient.geoJSONArea.findUnique({
        where: { id: areaId },
      });

      if (!area) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: "GeoJSON area not found" }),
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(area),
      };
    }

    // DELETE /geojson-admin/:id - Delete GeoJSON area
    if (event.httpMethod === "DELETE" && segments.length === 1) {
      const areaId = segments[0];
      console.log(`Delete GeoJSON area ${areaId} request received`);

      // Check if area exists
      const existingArea = await prismaClient.geoJSONArea.findUnique({
        where: { id: areaId },
      });

      if (!existingArea) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ message: "GeoJSON area not found" }),
        };
      }

      // Delete the area
      await prismaClient.geoJSONArea.delete({
        where: { id: areaId },
      });

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ message: "GeoJSON area deleted successfully" }),
      };
    }

    // Method not allowed
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  } catch (error) {
    console.error("Error in geojson-admin function:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({
        message: "Failed to process request",
        error: error.message,
      }),
    };
  } finally {
    await prismaClient.$disconnect();
  }
};

// Export the handler
module.exports = { handler: adminHandler };
