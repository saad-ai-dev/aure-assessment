// Entry point: configures Express with security middleware, routes, and error handling.
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import configureCors from './utils/cors.util.js';
import limiter from './utils/rateLimiter.util.js';
import { setupSwagger } from './utils/swagger.util.js';
import authRoutes from './routes/auth.routes.js';
import errorHandler from './middleware/error.middleware.js';
import logger from './utils/logger.util.js';

// Fail fast if JWT_SECRET is missing — prevents the server from running insecurely.
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required. Copy .env.example to .env and generate a secret.');
}

const app = express();
const PORT = process.env.PORT || 5000;

// Security and parsing middleware.
app.use(helmet());
app.use(configureCors());
app.use(morgan('dev'));
app.use(limiter);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount API routes under versioned prefix.
app.use('/api/v1/auth', authRoutes);

// Mount Swagger documentation UI.
setupSwagger(app);

/**
 * Health-check endpoint to verify the server is running.
 * Returns a simple JSON payload with uptime and timestamp.
 */
app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({
    status: 200,
    message: 'Server is healthy.',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Redirect root to API documentation.
app.get('/', (_req, res) => {
  res.redirect('/api-docs');
});

// Global error handler (must be registered after all routes).
app.use(errorHandler);

// Start the server only when this file is executed directly (not imported for testing).
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
    logger.info(`API docs available at http://localhost:${PORT}/api-docs`);
  });
}

export default app;
