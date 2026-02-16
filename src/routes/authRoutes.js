const express = require('express');
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { validate } = require('../validators');
const { userValidationSchemas } = require('../validators/schemas');
const { authLimiter, createAccountLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
router.post(
  '/register',
  createAccountLimiter,
  validate(userValidationSchemas.register, 'body'),
  authController.register
);

/**
 * @route POST /api/auth/login
 * @desc Login user
 * @access Public
 */
router.post(
  '/login',
  authLimiter,
  validate(userValidationSchemas.login, 'body'),
  authController.login
);

/**
 * @route GET /api/auth/profile
 * @desc Get user profile
 * @access Private
 */
router.get('/profile', authenticateToken, authController.getProfile);

/**
 * @route PUT /api/auth/profile
 * @desc Update user profile
 * @access Private
 */
router.put(
  '/profile',
  authenticateToken,
  validate(userValidationSchemas.updateProfile, 'body'),
  authController.updateProfile
);

module.exports = router;
