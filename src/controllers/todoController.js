const todoService = require('../services/todoService');
const logger = require('../utils/logger');

class TodoController {
  async createTodo(req, res, next) {
    try {
      const todo = await todoService.createTodo(req.user.id, req.body);

      res.status(201).json({
        success: true,
        message: 'Todo created successfully',
        data: { todo },
      });
    } catch (error) {
      next(error);
    }
  }

  async getTodos(req, res, next) {
    try {
      const result = await todoService.getTodos(req.user.id, req.query);

      res.status(200).json({
        success: true,
        message: 'Todos retrieved successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTodoById(req, res, next) {
    try {
      const todo = await todoService.getTodoById(req.user.id, req.params.id);

      res.status(200).json({
        success: true,
        message: 'Todo retrieved successfully',
        data: { todo },
      });
    } catch (error) {
      next(error);
    }
  }

  async updateTodo(req, res, next) {
    try {
      const todo = await todoService.updateTodo(req.user.id, req.params.id, req.body);

      res.status(200).json({
        success: true,
        message: 'Todo updated successfully',
        data: { todo },
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteTodo(req, res, next) {
    try {
      const { hardDelete } = req.query;
      await todoService.deleteTodo(req.user.id, req.params.id, hardDelete === 'true');

      res.status(200).json({
        success: true,
        message: 'Todo deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async restoreTodo(req, res, next) {
    try {
      const todo = await todoService.restoreTodo(req.user.id, req.params.id);

      res.status(200).json({
        success: true,
        message: 'Todo restored successfully',
        data: { todo },
      });
    } catch (error) {
      next(error);
    }
  }

  async getDeletedTodos(req, res, next) {
    try {
      const result = await todoService.getDeletedTodos(req.user.id, req.query);

      res.status(200).json({
        success: true,
        message: 'Deleted todos retrieved successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TodoController();
