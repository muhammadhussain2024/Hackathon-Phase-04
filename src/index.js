require('dotenv').config();
require('express-async-errors');

const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const compression = require('compression');

// Configuration
const config = require('./config/env');

// Database
const { connectDB, disconnectDB } = require('./config/database');

// Middleware
const { apiLimiter } = require('./middleware/rateLimiter');
const { mongoSanitizer, hppProtection, helmetConfig, corsConfig } = require('./middleware/security');
const { errorHandler, notFoundHandler, requestLogger } = require('./middleware/errorHandler');

// Documentation
const swaggerSpec = require('./docs/swagger');

// Utils
const logger = require('./utils/logger');
const healthMonitor = require('./utils/healthMonitor');

// Routes
const authRoutes = require('./routes/authRoutes');
const todoRoutes = require('./routes/todoRoutes');

// Initialize Express app
const app = express();
const PORT = config.port;

// ===== CORE MIDDLEWARE =====
// Security Middleware
app.use(helmetConfig);
app.use(cors(corsConfig));

// Rate Limiting
app.use(apiLimiter);

// Compression
app.use(compression());

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Data Sanitization
app.use(mongoSanitizer());

// HPP Protection (prevent HTTP Parameter Pollution)
app.use(hppProtection);

// Request Logging
app.use(requestLogger);

// ===== API DOCUMENTATION =====
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Phase 4 Todo API Docs',
}));

// ===== HEALTH CHECK ENDPOINTS =====
/**
 * @route GET /api/health
 * @desc Basic health check
 * @access Public
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

/**
 * @route GET /api/health/live
 * @desc Kubernetes liveness probe
 * @access Public
 */
app.get('/api/health/live', async (req, res) => {
  const probe = await healthMonitor.getLivenessProbe();
  const statusCode = probe.status === 'alive' ? 200 : 503;
  res.status(statusCode).json(probe);
});

/**
 * @route GET /api/health/ready
 * @desc Kubernetes readiness probe
 * @access Public
 */
app.get('/api/health/ready', async (req, res) => {
  const probe = await healthMonitor.getReadinessProbe();
  const statusCode = probe.status === 'ready' ? 200 : 503;
  res.status(statusCode).json(probe);
});

/**
 * @route GET /api/health/detailed
 * @desc Detailed system health information
 * @access Public
 */
app.get('/api/health/detailed', async (req, res) => {
  const health = await healthMonitor.getSystemHealth();
  const statusCode = health.status === 'healthy' ? 200 : 503;
  res.status(statusCode).json(health);
});

// ===== API ROUTES =====
app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);

// ===== ERROR HANDLING =====
app.use(notFoundHandler);
app.use(errorHandler);

// ===== SERVER START =====
const startServer = async () => {
  try {
    // Connect to database
    await connectDB();

    // Start listening
    const server = app.listen(PORT, () => {
      logger.info(`[SERVER] Running on http://localhost:${PORT}`);
      logger.info(`[SERVER] Environment: ${config.nodeEnv}`);
      logger.info(`[SERVER] API Docs: http://localhost:${PORT}/api-docs`);
    });

    // Handle graceful shutdown
    const shutdown = async (signal) => {
      logger.info(`[SERVER] Received ${signal}, shutting down gracefully...`);

      server.close(async () => {
        await disconnectDB();
        logger.info('[SERVER] Server shutdown complete');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('[SERVER] Graceful shutdown timeout, forcing exit');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    // Unhandled rejection handler
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('[SERVER] Unhandled Rejection at:', promise, 'reason:', reason);
    });

    // Uncaught exception handler
    process.on('uncaughtException', (error) => {
      logger.error('[SERVER] Uncaught Exception:', error);
      process.exit(1);
    });
  } catch (error) {
    logger.error('[SERVER] Failed to start server:', error.message);
    process.exit(1);
  }
};

// Start the server if not in test mode
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = app;
