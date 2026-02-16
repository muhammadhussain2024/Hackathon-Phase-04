const rateLimit = require('express-rate-limit');
const config = require('../config/env');
const logger = require('../utils/logger');

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
    retryAfter: Math.ceil(config.rateLimit.windowMs / 1000),
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health checks
    if (req.path === '/api/health') {
      return true;
    }
    return false;
  },
  handler: (req, res) => {
    logger.warn(`[RATE_LIMIT] Too many requests from IP: ${req.ip}`);
    res.status(429).json({
      success: false,
      message: 'Too many requests from this IP, please try again later.',
      retryAfter: Math.ceil(config.rateLimit.windowMs / 1000),
    });
  },
});

// Authentication route limiter (stricter)
const authLimiter = rateLimit({
  windowMs: config.rateLimit.loginWindowMs,
  max: config.rateLimit.loginAttempts,
  message: {
    success: false,
    message: 'Too many login attempts, please try again later.',
    retryAfter: Math.ceil(config.rateLimit.loginWindowMs / 1000),
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(`[RATE_LIMIT] Too many auth attempts from IP: ${req.ip}`);
    res.status(429).json({
      success: false,
      message: 'Too many login attempts, please try again later.',
      retryAfter: Math.ceil(config.rateLimit.loginWindowMs / 1000),
    });
  },
});

// Create user limiter
const createAccountLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // only 5 requests per hour
  message: {
    success: false,
    message: 'Too many accounts created from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(`[RATE_LIMIT] Too many account creation attempts from IP: ${req.ip}`);
    res.status(429).json({
      success: false,
      message: 'Too many accounts created from this IP, please try again later.',
    });
  },
});

module.exports = {
  apiLimiter,
  authLimiter,
  createAccountLimiter,
};
