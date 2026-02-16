const jwt = require('jsonwebtoken');
const config = require('../config/env');
const logger = require('../utils/logger');

const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      logger.warn(`[AUTH] Missing token from IP: ${req.ip}`);
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      });
    }

    jwt.verify(token, config.jwt.secret, (error, user) => {
      if (error) {
        logger.warn(`[AUTH] Invalid token from IP: ${req.ip} - ${error.message}`);
        return res.status(403).json({
          success: false,
          message: 'Invalid or expired token',
        });
      }

      req.user = user;
      next();
    });
  } catch (error) {
    logger.error('[AUTH] Authentication error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed',
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      logger.warn(`[AUTH] Missing user context from IP: ${req.ip}`);
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    if (roles.length && !roles.includes(req.user.role)) {
      logger.warn(`[AUTH] Unauthorized role access attempt. User: ${req.user.id}, IP: ${req.ip}`);
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
      });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  authorize,
};
