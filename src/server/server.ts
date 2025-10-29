import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import tourRoutes from './routes/tourRoutes';
import eventRoutes from './routes/eventRoutes';
import tenantRoutes from './routes/tenantRoutes';
import mapMarkerRoutes from './routes/mapMarkerRoutes';

export const prisma = new PrismaClient();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/tours', tourRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/mapmarkers', mapMarkerRoutes)

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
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
