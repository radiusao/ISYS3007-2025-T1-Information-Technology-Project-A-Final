// API URL configuration based on environment
// Default to Netlify Functions in production, fallback to local development server
const baseApiUrl = import.meta.env.PROD
  ? import.meta.env.VITE_API_URL || "https://superb-pastelito-ac2994.netlify.app/.netlify/functions/api"
  : "http://localhost:3001/api";

// Remove any hard-coded Railway URL references that might be in environment variables
const getApiUrl = () => {
  // Remove trailing slash if present
  const url = baseApiUrl.endsWith('/') ? baseApiUrl.slice(0, -1) : baseApiUrl;
  
  // Don't use Railway URL
  if (url.includes('railway.app')) {
    console.warn('Railway URL detected, using Netlify Functions instead');
    return import.meta.env.PROD
      ? "https://superb-pastelito-ac2994.netlify.app/.netlify/functions/api"
      : "http://localhost:3001/api";
  }
  
  return url;
};

export { getApiUrl as API_URL };

// Log the API URL configuration
console.log('API URL configured as:', getApiUrl());
