const Joi = require('joi');

// User validation schemas
const userValidationSchemas = {
  register: Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email',
        'any.required': 'Email is required',
      }),
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(30)
      .required()
      .messages({
        'string.alphanum': 'Username can only contain letters and numbers',
        'string.min': 'Username must be at least 3 characters',
        'string.max': 'Username must not exceed 30 characters',
        'any.required': 'Username is required',
      }),
    password: Joi.string()
      .min(8)
      .max(128)
      .required()
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[a-zA-Z\d@$!%*?&]{8,}$/)
      .messages({
        'string.pattern.base': 'Password must contain uppercase, lowercase, number and special character',
        'string.min': 'Password must be at least 8 characters',
        'string.max': 'Password must not exceed 128 characters',
        'any.required': 'Password is required',
      }),
  }),

  login: Joi.object({
    email: Joi.alternatives()
      .try(Joi.string().email(), Joi.string().alphanum())
      .required()
      .messages({
        'any.required': 'Email or username is required',
      }),
    password: Joi.string()
      .required()
      .messages({
        'any.required': 'Password is required',
      }),
  }),

  updateProfile: Joi.object({
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(30)
      .optional(),
    email: Joi.string()
      .email()
      .optional(),
  }),
};

// Todo validation schemas
const todoValidationSchemas = {
  create: Joi.object({
    title: Joi.string()
      .trim()
      .min(1)
      .max(200)
      .required()
      .messages({
        'string.min': 'Title must not be empty',
        'string.max': 'Title must not exceed 200 characters',
        'any.required': 'Title is required',
      }),
    description: Joi.string()
      .max(2000)
      .optional()
      .messages({
        'string.max': 'Description must not exceed 2000 characters',
      }),
    status: Joi.string()
      .valid('pending', 'in-progress', 'completed')
      .optional()
      .default('pending'),
    priority: Joi.string()
      .valid('low', 'medium', 'high', 'urgent')
      .optional()
      .default('medium'),
    dueDate: Joi.date()
      .optional()
      .messages({
        'date.base': 'Due date must be a valid date',
      }),
    tags: Joi.array()
      .items(Joi.string().max(50))
      .optional()
      .default([]),
  }),

  update: Joi.object({
    title: Joi.string()
      .trim()
      .min(1)
      .max(200)
      .optional(),
    description: Joi.string()
      .max(2000)
      .optional(),
    status: Joi.string()
      .valid('pending', 'in-progress', 'completed')
      .optional(),
    priority: Joi.string()
      .valid('low', 'medium', 'high', 'urgent')
      .optional(),
    dueDate: Joi.date()
      .optional(),
    tags: Joi.array()
      .items(Joi.string().max(50))
      .optional(),
  }),

  query: Joi.object({
    page: Joi.number()
      .integer()
      .min(1)
      .optional()
      .default(1),
    limit: Joi.number()
      .integer()
      .min(1)
      .max(100)
      .optional()
      .default(10),
    sort: Joi.string()
      .optional()
      .default('-createdAt'),
    status: Joi.string()
      .valid('pending', 'in-progress', 'completed')
      .optional(),
    priority: Joi.string()
      .valid('low', 'medium', 'high', 'urgent')
      .optional(),
    search: Joi.string()
      .optional(),
  }).unknown(true),
};

module.exports = {
  userValidationSchemas,
  todoValidationSchemas,
};
