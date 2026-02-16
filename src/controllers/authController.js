const authService = require('../services/authService');
const logger = require('../utils/logger');

class AuthController {
  async register(req, res, next) {
    try {
      logger.info(`[CONTROLLER] Register attempt from IP: ${req.ip}`);

      const result = await authService.register(req.body);

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      logger.info(`[CONTROLLER] Login attempt from IP: ${req.ip}`);

      const result = await authService.login(req.body);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req, res, next) {
    try {
      const user = await authService.getUserById(req.user.id);

      res.status(200).json({
        success: true,
        message: 'User profile retrieved',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const user = await authService.updateProfile(req.user.id, req.body);

      res.status(200).json({
        success: true,
        message: 'User profile updated successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
