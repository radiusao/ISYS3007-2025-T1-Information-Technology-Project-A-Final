/**
 * API endpoint configuration for the new split Netlify functions architecture
 * Each endpoint now has its own dedicated Netlify function
 */

// Base URL for Netlify functions
const NETLIFY_FUNCTIONS_BASE = "/.netlify/functions";

// Map of API endpoints to their corresponding Netlify functions
export const API_ENDPOINTS = {
  // Tours endpoints
  tours: {
    list: `${NETLIFY_FUNCTIONS_BASE}/tours`,
    byUrl: (url: string) => `${NETLIFY_FUNCTIONS_BASE}/tours/url/${url}`,
    byId: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/tours/id/${id}`,
    create: `${NETLIFY_FUNCTIONS_BASE}/tours-admin`,
    update: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/tours-admin/${id}`,
    delete: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/tours-admin/${id}`,
  },

  // Tenants endpoints
  tenants: {
    list: `${NETLIFY_FUNCTIONS_BASE}/tenants`,
    byUrl: (url: string) => `${NETLIFY_FUNCTIONS_BASE}/tenants/url/${url}`,
    byId: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/tenants/${id}`,
    create: `${NETLIFY_FUNCTIONS_BASE}/tenants-admin`,
    update: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/tenants-admin/${id}`,
    delete: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/tenants-admin/${id}`,
  },

  // Events endpoints
  events: {
    list: `${NETLIFY_FUNCTIONS_BASE}/events`,
    byUrl: (url: string) => `${NETLIFY_FUNCTIONS_BASE}/events/url/${url}`,
    byId: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/events/${id}`,
    create: `${NETLIFY_FUNCTIONS_BASE}/events-admin`,
    update: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/events-admin/${id}`,
    delete: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/events-admin/${id}`,
  },

  // GeoJSON endpoints
  geojson: {
    // Public endpoints
    list: `${NETLIFY_FUNCTIONS_BASE}/geojson`,
    all: `${NETLIFY_FUNCTIONS_BASE}/geojson/all`,
    byId: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/geojson/${id}`,

    // Admin endpoints
    admin: `${NETLIFY_FUNCTIONS_BASE}/geojson-admin`,
    adminById: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/geojson-admin/${id}`,
    create: `${NETLIFY_FUNCTIONS_BASE}/geojson-admin`,
    update: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/geojson-admin/${id}`,
    delete: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/geojson-admin/${id}`,
  },

  // Map markers endpoints
  mapmarkers: {
    list: `${NETLIFY_FUNCTIONS_BASE}/mapmarkers`,
    icons: `${NETLIFY_FUNCTIONS_BASE}/mapmarkers/icons`,
  },

  // Users endpoints
  users: {
    login: `${NETLIFY_FUNCTIONS_BASE}/users/login`,
    list: `${NETLIFY_FUNCTIONS_BASE}/users`,
    byId: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/users/${id}`,
    create: `${NETLIFY_FUNCTIONS_BASE}/users-admin`,
    update: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/users-admin/${id}`,
    delete: (id: string) => `${NETLIFY_FUNCTIONS_BASE}/users-admin/${id}`,
  },
};

/**
 * Helper function to get the full URL for an endpoint
 * @param endpoint - The endpoint path from API_ENDPOINTS
 * @returns The full URL including the domain in production
 */
export function getEndpointUrl(endpoint: string): string {
  // In production, prepend the Netlify domain
  if (import.meta.env.PROD) {
    return `https://superb-pastelito-ac2994.netlify.app${endpoint}`;
  }

  // In development, use the local Netlify dev server
  return `http://localhost:8888${endpoint}`;
}
