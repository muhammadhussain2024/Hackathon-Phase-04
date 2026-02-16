const express = require('express');
const todoController = require('../controllers/todoController');
const { authenticateToken } = require('../middleware/auth');
const { validate } = require('../validators');
const { todoValidationSchemas } = require('../validators/schemas');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * @route POST /api/todos
 * @desc Create a new todo
 * @access Private
 */
router.post(
  '/',
  validate(todoValidationSchemas.create, 'body'),
  todoController.createTodo
);

/**
 * @route GET /api/todos
 * @desc Get all todos with filtering, pagination, sorting
 * @access Private
 */
router.get(
  '/',
  validate(todoValidationSchemas.query, 'query'),
  todoController.getTodos
);

/**
 * @route GET /api/todos/deleted
 * @desc Get all soft-deleted todos
 * @access Private
 */
router.get('/deleted/list', todoController.getDeletedTodos);

/**
 * @route GET /api/todos/:id
 * @desc Get a specific todo
 * @access Private
 */
router.get('/:id', todoController.getTodoById);

/**
 * @route PUT /api/todos/:id
 * @desc Update a todo
 * @access Private
 */
router.put(
  '/:id',
  validate(todoValidationSchemas.update, 'body'),
  todoController.updateTodo
);

/**
 * @route DELETE /api/todos/:id
 * @desc Delete a todo (soft or hard)
 * @access Private
 */
router.delete('/:id', todoController.deleteTodo);

/**
 * @route POST /api/todos/:id/restore
 * @desc Restore a soft-deleted todo
 * @access Private
 */
router.post('/:id/restore', todoController.restoreTodo);

module.exports = router;
