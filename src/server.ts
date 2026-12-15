import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db';
import errorHandler from './middleware/errorHandler';

// Route handlers
import incidentRoutes from './routes/incidentRoutes';
import statsRoutes from './routes/statsRoutes';
import authRoutes from './routes/authRoutes';
import supplyRoutes from './routes/supplyRoutes';
import requestRoutes from './routes/requestRoutes';
import shelterRoutes from './routes/shelterRoutes';
import allocationRoutes from './routes/allocationRoutes';
import userRoutes from './routes/userRoutes';
import seedRoutes from './routes/seedRoutes';

// Load environment variables
dotenv.config();

// Initialize Express Application
const app: Application = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Global Middlewares
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health Check / Root Telemetry Route
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'online',
    service: 'ReliefGrid BD - Production Disaster Response Telemetry API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: 'GET /',
      incidents: {
        list: 'GET /api/incidents',
        create: 'POST /api/incidents',
        update: 'PATCH /api/incidents/:id',
      },
      stats: 'GET /api/stats',
      auth: {
        login: 'POST /api/auth/login',
        register: 'POST /api/auth/register',
        profile: 'GET /api/auth/me',
      },
      supplies: {
        list: 'GET /api/supplies',
        create: 'POST /api/supplies',
      },
      requests: {
        list: 'GET /api/requests',
        create: 'POST /api/requests',
      },
      shelters: {
        list: 'GET /api/shelters',
        create: 'POST /api/shelters (ADMIN, COORDINATOR, SHELTER_MANAGER)',
        update: 'PATCH /api/shelters/:id (ADMIN, COORDINATOR, SHELTER_MANAGER)',
      },
      allocations: {
        list: 'GET /api/allocations (ADMIN, COORDINATOR, ORGANIZATION)',
        create: 'POST /api/allocations (ADMIN, COORDINATOR, ORGANIZATION)',
      },
      users: {
        list: 'GET /api/users (ADMIN)',
        update: 'PATCH /api/users/:id (ADMIN)',
      },
      seed: 'POST /api/seed',
    },
  });
});

// API Routes
app.use('/api/incidents', incidentRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/supplies', supplyRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/relief-requests', requestRoutes);
app.use('/api/shelters', shelterRoutes);
app.use('/api/allocations', allocationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/seed', seedRoutes);

// Catch-all 404 handler for undefined API routes (Express v5 compatible)
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.originalUrl}' does not exist on ReliefGrid BD server.`,
  });
});

// Global Error Handler Middleware
app.use(errorHandler);

// Start Server
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`[ReliefGrid BD API] Server running on port ${PORT}`);
    console.log(`[ReliefGrid BD API] Health Check: http://localhost:${PORT}/`);
    console.log(`[ReliefGrid BD API] Telemetry Stats: http://localhost:${PORT}/api/stats`);
    console.log(`=======================================================`);
  });
}

export default app;
