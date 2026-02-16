const Todo = require('../models/Todo');
const logger = require('../utils/logger');
const { AppError } = require('../middleware/errorHandler');

class TodoService {
  async createTodo(userId, todoData) {
    try {
      const todo = new Todo({
        userId,
        ...todoData,
      });

      await todo.save();
      logger.info(`[TODO] Todo created: ${todo.id} for user: ${userId}`);

      return todo;
    } catch (error) {
      logger.error('[TODO_SERVICE] Create todo error:', error.message);
      throw error;
    }
  }

  async getTodoById(userId, todoId) {
    try {
      const todo = await Todo.findOne({
        _id: todoId,
        userId,
        isDeleted: false,
      });

      if (!todo) {
        throw new AppError('Todo not found', 404);
      }

      return todo;
    } catch (error) {
      logger.error('[TODO_SERVICE] Get todo error:', error.message);
      throw error;
    }
  }

  async getTodos(userId, filterOptions) {
    try {
      const { page = 1, limit = 10, sort = '-createdAt', status, priority, search } = filterOptions;

      // Build query for non-deleted todos
      const query = { userId, isDeleted: false };

      if (status) {
        query.status = status;
      }

      if (priority) {
        query.priority = priority;
      }

      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ];
      }

      // Execute query with pagination
      const skip = (page - 1) * limit;

      const [todos, total] = await Promise.all([
        Todo.find(query)
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Todo.countDocuments(query),
      ]);

      logger.info(`[TODO] Retrieved ${todos.length} todos for user: ${userId}`);

      return {
        todos,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('[TODO_SERVICE] Get todos error:', error.message);
      throw error;
    }
  }

  async updateTodo(userId, todoId, updateData) {
    try {
      const todo = await Todo.findOneAndUpdate(
        { _id: todoId, userId, isDeleted: false },
        { $set: updateData },
        { new: true, runValidators: true }
      );

      if (!todo) {
        throw new AppError('Todo not found', 404);
      }

      logger.info(`[TODO] Todo updated: ${todoId} for user: ${userId}`);

      return todo;
    } catch (error) {
      logger.error('[TODO_SERVICE] Update todo error:', error.message);
      throw error;
    }
  }

  async deleteTodo(userId, todoId, hardDelete = false) {
    try {
      if (hardDelete) {
        const result = await Todo.findOneAndDelete({
          _id: todoId,
          userId,
        });

        if (!result) {
          throw new AppError('Todo not found', 404);
        }

        logger.info(`[TODO] Todo hard deleted: ${todoId} for user: ${userId}`);
      } else {
        // Soft delete
        const todo = await Todo.findOneAndUpdate(
          { _id: todoId, userId, isDeleted: false },
          {
            $set: {
              isDeleted: true,
              deletedAt: new Date(),
            },
          },
          { new: true }
        );

        if (!todo) {
          throw new AppError('Todo not found', 404);
        }

        logger.info(`[TODO] Todo soft deleted: ${todoId} for user: ${userId}`);
      }

      return { success: true };
    } catch (error) {
      logger.error('[TODO_SERVICE] Delete todo error:', error.message);
      throw error;
    }
  }

  async restoreTodo(userId, todoId) {
    try {
      const todo = await Todo.findOneAndUpdate(
        { _id: todoId, userId, isDeleted: true },
        {
          $set: {
            isDeleted: false,
            deletedAt: null,
          },
        },
        { new: true }
      );

      if (!todo) {
        throw new AppError('Deleted todo not found', 404);
      }

      logger.info(`[TODO] Todo restored: ${todoId} for user: ${userId}`);

      return todo;
    } catch (error) {
      logger.error('[TODO_SERVICE] Restore todo error:', error.message);
      throw error;
    }
  }

  async getDeletedTodos(userId, filterOptions) {
    try {
      const { page = 1, limit = 10, sort = '-deletedAt' } = filterOptions;

      const skip = (page - 1) * limit;

      const [todos, total] = await Promise.all([
        Todo.find({ userId, isDeleted: true })
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Todo.countDocuments({ userId, isDeleted: true }),
      ]);

      logger.info(`[TODO] Retrieved ${todos.length} deleted todos for user: ${userId}`);

      return {
        todos,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('[TODO_SERVICE] Get deleted todos error:', error.message);
      throw error;
    }
  }
}

module.exports = new TodoService();
