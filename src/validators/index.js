const logger = require('../utils/logger');

/**
 * Validation middleware factory
 * @param {Joi.Schema} schema - The Joi validation schema
 * @param {string} dataSource - Where to validate from (body, query, params)
 */
const validate = (schema, dataSource = 'body') => {
  return (req, res, next) => {
    const data = dataSource === 'body' ? req.body : dataSource === 'query' ? req.query : req.params;

    const { error, value } = schema.validate(data, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      logger.warn(`[VALIDATION] Validation failed for ${dataSource}:`, {
        path: req.path,
        errors,
        ip: req.ip,
      });

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    // Replace the original data with validated data
    if (dataSource === 'body') {
      req.body = value;
    } else if (dataSource === 'query') {
      req.query = value;
    } else {
      req.params = value;
    }

    next();
  };
};

module.exports = { validate };
