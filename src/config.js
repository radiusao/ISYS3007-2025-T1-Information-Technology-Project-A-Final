// API URL configuration based on environment
const API_URL = import.meta.env.PROD
  ? import.meta.env.VITE_API_URL || "https://web-production-5705.up.railway.app/api/"
  : "http://localhost:3001";

export { API_URL };
