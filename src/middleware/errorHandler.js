const logger = require('../utils/logger');
const config = require('../config/env');

// Custom error class
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error handler middleware
 */
const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  const isDevelopment = config.nodeEnv === 'development';

  // Log the error
  const logMessage = {
    message: error.message,
    statusCode,
    method: req.method,
    path: req.path,
    ip: req.ip,
    userId: req.user?.id || 'anonymous',
  };

  if (statusCode >= 500) {
    logger.error('SERVER_ERROR:', logMessage);
  } else if (statusCode >= 400) {
    logger.warn('CLIENT_ERROR:', logMessage);
  }

  // Prepare response
  const response = {
    success: false,
    message: error.message || 'Internal server error',
    ...(isDevelopment && { stack: error.stack }),
  };

  // Handle specific error types
  if (error.name === 'ValidationError') {
    response.statusCode = 400;
    response.message = 'Validation failed';
    response.errors = Object.values(error.errors).map(err => err.message);
  } else if (error.name === 'CastError') {
    response.statusCode = 400;
    response.message = 'Invalid ID format';
  } else if (error.name === 'MongoServerError' && error.code === 11000) {
    response.statusCode = 409;
    response.message = 'Duplicate field value entered';
    response.field = Object.keys(error.keyPattern)[0];
  } else if (error.name === 'JsonWebTokenError') {
    response.statusCode = 401;
    response.message = 'Invalid token';
  } else if (error.name === 'TokenExpiredError') {
    response.statusCode = 401;
    response.message = 'Token has expired';
  }

  res.status(response.statusCode || statusCode).json(response);
};

/**
 * Not found handler middleware
 */
const notFoundHandler = (req, res) => {
  logger.warn(`[NOT_FOUND] ${req.method} ${req.path} from IP: ${req.ip}`);

  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.path}`,
  });
};

/**
 * Request logging middleware
 */
const requestLogger = (req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const log = {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userId: req.user?.id || 'anonymous',
    };

    if (res.statusCode >= 500) {
      logger.error('[REQUEST]', log);
    } else if (res.statusCode >= 400) {
      logger.warn('[REQUEST]', log);
    } else {
      logger.info('[REQUEST]', log);
    }
  });

  next();
};

module.exports = {
  AppError,
  errorHandler,
  notFoundHandler,
  requestLogger,
};
