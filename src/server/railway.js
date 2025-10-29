import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import tourRoutes from './routes/tourRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import tenantRoutes from './routes/tenantRoutes.js';
import mapMarkerRoutes from './routes/mapMarkerRoutes.js';

// Initialize PrismaClient
const prisma = new PrismaClient({
  log: ['error'],
  errorFormat: 'minimal',
});

// Export prisma for use in routes
export { prisma };

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: '*', // Allow all origins - you can restrict this in production
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Routes
app.use('/api/tours', tourRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/mapmarkers', mapMarkerRoutes)


// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({ 
    message: 'The Farm Byron Bay API', 
    endpoints: [
      '/api/tours',
      '/api/events',
      '/api/tenants',
      '/health'
    ]
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
