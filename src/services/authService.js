const User = require('../models/User');
const logger = require('../utils/logger');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { AppError } = require('../middleware/errorHandler');

class AuthService {
  async register(userData) {
    try {
      const { email, username, password } = userData;

      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ email }, { username }],
      });

      if (existingUser) {
        throw new AppError(
          `User with this ${existingUser.email === email ? 'email' : 'username'} already exists`,
          409
        );
      }

      // Create new user
      const user = new User({ email, username, password });
      await user.save();

      logger.info(`[AUTH] User registered: ${user.id}`);

      // Generate token
      const token = this.generateToken(user);

      return {
        user: user.toJSON(),
        token,
      };
    } catch (error) {
      logger.error('[AUTH_SERVICE] Registration error:', error.message);
      throw error;
    }
  }

  async login(loginData) {
    try {
      const { email, password } = loginData;

      // Find user by email or username
      const user = await User.findOne({
        $or: [{ email }, { username: email }],
      }).select('+password');

      if (!user || !(await user.comparePassword(password))) {
        logger.warn(`[AUTH] Failed login attempt: ${email}`);
        throw new AppError('Invalid email or password', 401);
      }

      if (!user.isActive) {
        throw new AppError('Account is deactivated', 403);
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      logger.info(`[AUTH] User logged in: ${user.id}`);

      // Generate token
      const token = this.generateToken(user);

      return {
        user: user.toJSON(),
        token,
      };
    } catch (error) {
      logger.error('[AUTH_SERVICE] Login error:', error.message);
      throw error;
    }
  }

  generateToken(user) {
    return jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      config.jwt.secret,
      { expiresIn: config.jwt.expire }
    );
  }

  async getUserById(userId) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new AppError('User not found', 404);
      }

      return user;
    } catch (error) {
      logger.error('[AUTH_SERVICE] Get user error:', error.message);
      throw error;
    }
  }

  async updateProfile(userId, updateData) {
    try {
      const { username, email } = updateData;

      // Check if new email or username already exists
      if (email || username) {
        const checkQuery = [];
        if (email) checkQuery.push({ email, _id: { $ne: userId } });
        if (username) checkQuery.push({ username, _id: { $ne: userId } });

        const existingUser = await User.findOne({ $or: checkQuery });

        if (existingUser) {
          throw new AppError(
            `User with this ${existingUser.email === email ? 'email' : 'username'} already exists`,
            409
          );
        }
      }

      const user = await User.findByIdAndUpdate(
        userId,
        { $set: updateData },
        { new: true, runValidators: true }
      );

      logger.info(`[AUTH] User profile updated: ${userId}`);

      return user;
    } catch (error) {
      logger.error('[AUTH_SERVICE] Update profile error:', error.message);
      throw error;
    }
  }
}

module.exports = new AuthService();
