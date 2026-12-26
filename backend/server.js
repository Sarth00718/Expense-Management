import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { config } from './config/config.js';
import connectDB from './config/database.js';

// Initialize Express app
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
const app = express();
app.use(helmet());
if (!config.mongodbUri || !config.jwtSecret || (config.nodeEnv === 'production' && config.jwtSecret.length < 32)) {
  throw new Error('Configure MONGODB_URI and a strong JWT_SECRET before startup');
}
const httpServer = createServer(app);

// Initialize Socket.io
const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (!origin || config.clientUrls.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST']
  }
});

// Connect to MongoDB
if (config.nodeEnv !== 'test') await connectDB();

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || config.clientUrls.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize notification service with Socket.io
import { initializeSocketIO } from './services/notificationService.js';
initializeSocketIO(io);

// Make io accessible to routes
app.set('io', io);

// Import routes
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import currencyRoutes from './routes/currencyRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import approvalRoutes from './routes/approvalRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Exe$Man API is running',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString()
  });
});

// Mount routes
app.use(['/api/auth/login', '/api/auth/signup'], rateLimit({
  windowMs: 900000, limit: 25, skipSuccessfulRequests: true
}));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/currency', currencyRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/approvals', approvalRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationRoutes);

// Socket.io connection handling is now managed by notificationService

// Import error handling middleware
import { errorHandler, notFound } from './middleware/errorMiddleware.js';

// 404 handler - must be after all routes
app.use(notFound);

// Error handling middleware - must be last
app.use(errorHandler);

// Start server
if (config.nodeEnv !== 'test') httpServer.listen(config.port, () => {
  console.log(`Server running in ${config.nodeEnv} mode on port ${config.port}`);
});

export { io, app };
