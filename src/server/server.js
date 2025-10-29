import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import tourRoutes from './routes/tourRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import tenantRoutes from './routes/tenantRoutes.js';
import mapMarkerRoutes from './routes/mapMarkerRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import rbacRoutes from './routes/rbacRoutes.js';
import { authenticateToken } from './middleware/authMiddleware.js';
import { standardRateLimit } from './middleware/rateLimitMiddleware.js';
import { sanitizeMiddleware } from './utils/sanitizer.js';

export const prisma = new PrismaClient();

const app = express();
const PORT = process.env.PORT || 3001;

// Trust proxy - important for rate limiting behind reverse proxies
app.set('trust proxy', 1);

// Middleware
app.use(cors());
app.use(express.json());

// Apply global sanitization middleware to all routes
app.use(sanitizeMiddleware);

// Apply standard rate limiting to all routes
app.use('/api/', standardRateLimit);

// Apply authentication middleware to all routes (sets req.user if authenticated)
app.use('/api/', authenticateToken);

// Routes
app.use('/api/tours', tourRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/mapmarkers', mapMarkerRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/rbac', rbacRoutes);

// Health check endpoint (no rate limiting needed)
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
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
