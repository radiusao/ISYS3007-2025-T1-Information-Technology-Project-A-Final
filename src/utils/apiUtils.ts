// Direct URLs for API endpoints
import { API_ENDPOINTS, getEndpointUrl } from "./apiEndpoints";

/**
 * Maps old API endpoints to new split function endpoints
 */
function mapToNewEndpoint(endpoint: string): string {
  // Remove leading slash if present
  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint.substring(1)
    : endpoint;

  // Parse the endpoint to determine which function to call
  const parts = normalizedEndpoint.split("/");
  const resource = parts[0];

  switch (resource) {
    case "tours":
      if (parts.length === 1) {
        // GET all tours
        return API_ENDPOINTS.tours.list;
      } else if (parts.length === 2) {
        // GET/PUT/DELETE tour by ID
        const id = parts[1];
        if (id === "url" && parts[2]) {
          // Special case for URL lookup
          return API_ENDPOINTS.tours.byUrl(parts[2]);
        }
        return API_ENDPOINTS.tours.byId(id);
      } else if (parts[1] === "url" && parts[2]) {
        return API_ENDPOINTS.tours.byUrl(parts[2]);
      } else if (parts[1] === "id" && parts[2]) {
        return API_ENDPOINTS.tours.byId(parts[2]);
      }
      break;

    case "tenants":
      if (parts.length === 1) {
        return API_ENDPOINTS.tenants.list;
      } else if (parts.length === 2) {
        const id = parts[1];
        return API_ENDPOINTS.tenants.byId(id);
      } else if (parts[1] === "url" && parts[2]) {
        return API_ENDPOINTS.tenants.byUrl(parts[2]);
      }
      break;

    case "events":
      if (parts.length === 1) {
        return API_ENDPOINTS.events.list;
      } else if (parts.length === 2) {
        const id = parts[1];
        return API_ENDPOINTS.events.byId(id);
      } else if (parts[1] === "url" && parts[2]) {
        return API_ENDPOINTS.events.byUrl(parts[2]);
      }
      break;

    case "geojson":
      if (parts.length === 1) {
        return API_ENDPOINTS.geojson.list;
      } else if (parts.length === 2) {
        const id = parts[1];
        if (id === "all") {
          return API_ENDPOINTS.geojson.all;
        }
        return API_ENDPOINTS.geojson.byId(id);
      }
      break;

    case "geojson-admin":
      if (parts.length === 1) {
        return API_ENDPOINTS.geojson.admin;
      } else if (parts.length === 2) {
        const id = parts[1];
        return API_ENDPOINTS.geojson.adminById(id);
      }
      break;

    case "mapmarkers":
      if (parts.length === 1) {
        return API_ENDPOINTS.mapmarkers.list;
      } else if (parts[1] === "icons") {
        return API_ENDPOINTS.mapmarkers.icons;
      }
      break;

    case "users":
      if (parts.length === 1) {
        return API_ENDPOINTS.users.list;
      } else if (parts[1] === "login") {
        return API_ENDPOINTS.users.login;
      } else if (parts.length === 2) {
        return API_ENDPOINTS.users.byId(parts[1]);
      }
      break;
  }

  // If no mapping found, return the original endpoint
  return normalizedEndpoint;
}

/**
 * Determines which endpoint to use based on the HTTP method and resource
 */
function getEndpointForMethod(endpoint: string, method: string): string {
  const parts = endpoint.split("/");
  const resource = parts[0];

  // For admin operations (POST, PUT, DELETE), use the admin endpoints
  if (method === "POST" || method === "PUT" || method === "DELETE") {
    switch (resource) {
      case "tours":
        if (method === "POST") {
          return API_ENDPOINTS.tours.create;
        } else if (parts[1]) {
          return method === "PUT"
            ? API_ENDPOINTS.tours.update(parts[1])
            : API_ENDPOINTS.tours.delete(parts[1]);
        }
        break;

      case "tenants":
        if (method === "POST") {
          return API_ENDPOINTS.tenants.create;
        } else if (parts[1]) {
          return method === "PUT"
            ? API_ENDPOINTS.tenants.update(parts[1])
            : API_ENDPOINTS.tenants.delete(parts[1]);
        }
        break;

      case "events":
        if (method === "POST") {
          return API_ENDPOINTS.events.create;
        } else if (parts[1]) {
          return method === "PUT"
            ? API_ENDPOINTS.events.update(parts[1])
            : API_ENDPOINTS.events.delete(parts[1]);
        }
        break;

      case "geojson":
        // Public GeoJSON endpoint only supports GET
        break;

      case "geojson-admin":
        if (method === "POST") {
          return API_ENDPOINTS.geojson.create;
        } else if (parts[1]) {
          return method === "PUT"
            ? API_ENDPOINTS.geojson.update(parts[1])
            : method === "DELETE"
            ? API_ENDPOINTS.geojson.delete(parts[1])
            : API_ENDPOINTS.geojson.adminById(parts[1]); // Add GET case
        }
        break;

      case "users":
        if (method === "POST" && parts[1] !== "login") {
          return API_ENDPOINTS.users.create;
        } else if (parts[1] && parts[1] !== "login") {
          return method === "PUT"
            ? API_ENDPOINTS.users.update(parts[1])
            : API_ENDPOINTS.users.delete(parts[1]);
        }
        break;
    }
  }

  // For GET requests and login, use the mapped endpoint
  return mapToNewEndpoint(endpoint);
}

/**
 * Helper function to handle API fetch requests with proper error handling
 * @param endpoint - The API endpoint to fetch from (without the base URL)
 * @param options - Fetch options including method, headers, body, etc.
 * @returns Promise resolving to the JSON response data
 */
export async function fetchFromAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  // Ensure endpoint doesn't start with a slash
  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint.substring(1)
    : endpoint;

  // Determine the method (default to GET)
  const method = options.method || "GET";

  // Get the appropriate endpoint based on the method
  const mappedEndpoint = getEndpointForMethod(normalizedEndpoint, method);

  // Get the full URL for the endpoint
  const url = getEndpointUrl(mappedEndpoint);

  console.log(`Making API request to: ${url}`);

  try {
    console.log(`Fetching from URL: ${url} with method: ${method}`);
    console.log("Request headers:", options.headers);

    // Safely log request body based on its type
    if (options.body) {
      if (typeof options.body === "string") {
        console.log(
          "Request body (string):",
          options.body.substring(0, 200) +
            (options.body.length > 200 ? "..." : "")
        );
      } else {
        console.log(
          "Request body (type):",
          Object.prototype.toString.call(options.body)
        );
      }
    } else {
      console.log("Request body: None");
    }

    const response = await fetch(url, {
      ...options,
      method: method,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    console.log(`Response status: ${response.status} ${response.statusText}`);

    // Check content type to help debug issues
    const contentType = response.headers.get("content-type");
    console.log(`Response content type: ${contentType}`);

    if (!response.ok) {
      // Try to parse error message from response if possible
      let errorMessage: string;
      let responseText = "";

      try {
        responseText = await response.text();
        console.log(
          `Error response text (first 200 chars): ${responseText.substring(
            0,
            200
          )}...`
        );

        // Try to parse as JSON if it looks like JSON
        if (contentType?.includes("application/json")) {
          const errorData = JSON.parse(responseText);
          errorMessage =
            errorData.message ||
            `Error: ${response.status} ${response.statusText}`;
        } else {
          errorMessage = `Error: ${response.status} ${response.statusText}`;
        }
      } catch (parseError) {
        console.error("Failed to parse error response:", parseError);
        errorMessage = `Error: ${response.status} ${response.statusText}. Response parsing failed.`;
      }

      throw new Error(errorMessage);
    }

    try {
      // Get the raw text first so we can log it in case of JSON parse errors
      const responseText = await response.text();
      console.log(
        `Response text (first 200 chars): ${responseText.substring(0, 200)}...`
      );

      // Parse the JSON manually
      const data = JSON.parse(responseText) as T;
      return data;
    } catch (jsonError) {
      console.error("Failed to parse JSON response:", jsonError);
      throw new Error(
        `Invalid JSON response. Error: ${
          jsonError instanceof Error ? jsonError.message : String(jsonError)
        }`
      );
    }
  } catch (error) {
    console.error(`API request failed for ${url}:`, error);
    throw error;
  }
}

/**
 * Get auth header with the token
 */
export function getAuthHeader(): HeadersInit {
  const token = localStorage.getItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
}
