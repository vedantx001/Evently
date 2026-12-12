import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import eventRoutes from './routes/eventRoutes.js';

const DEFAULT_DEV_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173'];

/**
 * Builds the list of allowed CORS origins from CLIENT_URL and (outside production) localhost dev origins.
 */
const buildAllowedOrigins = (clientUrl, isProduction) => {
  const configuredOrigins = String(clientUrl || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (isProduction) {
    return new Set(configuredOrigins);
  }

  return new Set([...DEFAULT_DEV_ORIGINS, ...configuredOrigins]);
};

/**
 * Creates a configured Express application instance.
 * Accepting optional overrides allows tests to verify CORS, rate limiting, and production error handling cleanly.
 */
export const createApp = ({
  clientUrl = process.env.CLIENT_URL,
  isProduction = process.env.NODE_ENV === 'production',
  authRateLimitMax = process.env.NODE_ENV === 'test' ? 1000 : 25,
  apiRateLimitMax = process.env.NODE_ENV === 'test' ? 1000 : 200,
  registerExtraRoutes,
} = {}) => {
  const app = express();

  // Trust the first reverse proxy (Render) so rate limiters read the client's real IP from X-Forwarded-For.
  app.set('trust proxy', 1);

  // Apply standard security HTTP headers and hide X-Powered-By.
  app.use(helmet());

  const allowedOrigins = buildAllowedOrigins(clientUrl, isProduction);
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests without an Origin header (e.g. Render health checks, server-to-server, curl).
        if (!origin) {
          return callback(null, true);
        }

        const normalizedOrigin = origin.trim().replace(/\/+$/, '');
        if (allowedOrigins.has(normalizedOrigin)) {
          return callback(null, true);
        }

        const corsError = new Error('CORS origin not allowed');
        corsError.statusCode = 403;
        return callback(corsError);
      },
    }),
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health-check route verifying both the API process and live MongoDB connection readiness.
  app.get('/', (_req, res) => {
    const isDbConnected = mongoose.connection.readyState === 1;
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Service unavailable: database not connected',
        database: 'disconnected',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Evently API is running!',
      database: 'connected',
    });
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: authRateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many authentication attempts. Please try again later.' },
  });

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: apiRateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests. Please try again later.' },
  });

  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api', apiLimiter);
  app.use('/api/events', eventRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/admin', dashboardRoutes);

  if (typeof registerExtraRoutes === 'function') {
    registerExtraRoutes(app);
  }

  // Return JSON for unknown endpoints instead of Express's default HTML 404 page.
  app.use((_req, res) => {
    res.status(404).json({ message: 'Route not found' });
  });

  // Centralized JSON error handler for malformed JSON, CORS errors, and unexpected failures.
  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ message: 'Invalid JSON payload' });
    }

    if (err?.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
      return res.status(err.statusCode).json({ message: err.message });
    }

    return res.status(500).json({ message: 'Internal server error' });
  });

  return app;
};

const app = createApp();

export default app;
