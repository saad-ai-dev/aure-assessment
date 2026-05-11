// Configures CORS middleware using the allowed origin from environment variables.
import cors from 'cors';

/**
 * Creates a configured CORS middleware that permits requests from CORS_ORIGIN.
 * Allows credentials and common HTTP methods/headers for the frontend to communicate.
 */
const configureCors = () => {
  const corsOptions = {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };

  return cors(corsOptions);
};

export default configureCors;
