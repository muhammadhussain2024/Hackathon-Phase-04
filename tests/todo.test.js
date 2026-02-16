const request = require('supertest');
const app = require('../src/index');
const logger = require('../src/utils/logger');

jest.mock('../src/utils/logger');

describe('Todo Routes', () => {
  let token;
  let userId;

  beforeEach(async () => {
    // Register and login a user
    const userData = {
      email: 'test@example.com',
      username: 'testuser',
      password: 'Test@1234567',
    };

    const response = await request(app)
      .post('/api/auth/register')
      .send(userData);

    token = response.body.data.token;
    userId = response.body.data.user._id;
  });

  describe('POST /api/todos', () => {
    it('should create a new todo with valid data', async () => {
      const todoData = {
        title: 'Test Todo',
        description: 'A test todo item',
        status: 'pending',
        priority: 'high',
      };

      const response = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${token}`)
        .send(todoData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.todo).toHaveProperty('_id');
      expect(response.body.data.todo.title).toBe(todoData.title);
      expect(response.body.data.todo.userId).toBe(userId);
    });

    it('should reject todo without title', async () => {
      const todoData = {
        description: 'Missing title',
        status: 'pending',
      };

      const response = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${token}`)
        .send(todoData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject todo with invalid status', async () => {
      const todoData = {
        title: 'Test Todo',
        status: 'invalid-status',
      };

      const response = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${token}`)
        .send(todoData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject request without token', async () => {
      const todoData = {
        title: 'Test Todo',
      };

      const response = await request(app)
        .post('/api/todos')
        .send(todoData);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/todos', () => {
    beforeEach(async () => {
      // Create multiple todos
      const todos = [
        { title: 'Todo 1', priority: 'high', status: 'pending' },
        { title: 'Todo 2', priority: 'medium', status: 'in-progress' },
        { title: 'Todo 3', priority: 'low', status: 'completed' },
      ];

      for (const todo of todos) {
        await request(app)
          .post('/api/todos')
          .set('Authorization', `Bearer ${token}`)
          .send(todo);
      }
    });

    it('should get all todos for authenticated user', async () => {
      const response = await request(app)
        .get('/api/todos')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.todos).toHaveLength(3);
      expect(response.body.data.pagination).toHaveProperty('total');
      expect(response.body.data.pagination.total).toBe(3);
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/todos?page=1&limit=2')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.todos).toHaveLength(2);
      expect(response.body.data.pagination.page).toBe(1);
      expect(response.body.data.pagination.limit).toBe(2);
      expect(response.body.data.pagination.pages).toBe(2);
    });

    it('should filter by status', async () => {
      const response = await request(app)
        .get('/api/todos?status=pending')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.todos).toHaveLength(1);
      expect(response.body.data.todos[0].status).toBe('pending');
    });

    it('should filter by priority', async () => {
      const response = await request(app)
        .get('/api/todos?priority=high')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.todos).toHaveLength(1);
      expect(response.body.data.todos[0].priority).toBe('high');
    });

    it('should search by title', async () => {
      const response = await request(app)
        .get('/api/todos?search=Todo 2')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.todos).toHaveLength(1);
      expect(response.body.data.todos[0].title).toBe('Todo 2');
    });

    it('should support sorting', async () => {
      const response = await request(app)
        .get('/api/todos?sort=title')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.todos[0].title).toBe('Todo 1');
      expect(response.body.data.todos[2].title).toBe('Todo 3');
    });
  });

  describe('GET /api/todos/:id', () => {
    let todoId;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Test Todo' });

      todoId = response.body.data.todo._id;
    });

    it('should get a specific todo', async () => {
      const response = await request(app)
        .get(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.todo._id).toBe(todoId);
    });

    it('should return 404 for non-existent todo', async () => {
      const response = await request(app)
        .get('/api/todos/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/todos/:id', () => {
    let todoId;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Original Title' });

      todoId = response.body.data.todo._id;
    });

    it('should update a todo', async () => {
      const updateData = {
        title: 'Updated Title',
        status: 'in-progress',
        priority: 'high',
      };

      const response = await request(app)
        .put(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.todo.title).toBe('Updated Title');
      expect(response.body.data.todo.status).toBe('in-progress');
    });

    it('should reject invalid status update', async () => {
      const updateData = {
        status: 'invalid-status',
      };

      const response = await request(app)
        .put(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/todos/:id', () => {
    let todoId;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Test Todo' });

      todoId = response.body.data.todo._id;
    });

    it('should soft delete a todo', async () => {
      const response = await request(app)
        .delete(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify todo is soft deleted
      const getResponse = await request(app)
        .get(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(getResponse.status).toBe(404);
    });

    it('should hard delete a todo', async () => {
      const response = await request(app)
        .delete(`/api/todos/${todoId}?hardDelete=true`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /api/todos/:id/restore', () => {
    let todoId;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Test Todo' });

      todoId = response.body.data.todo._id;

      // Soft delete the todo
      await request(app)
        .delete(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${token}`);
    });

    it('should restore a soft-deleted todo', async () => {
      const response = await request(app)
        .post(`/api/todos/${todoId}/restore`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify todo is restored
      const getResponse = await request(app)
        .get(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(getResponse.status).toBe(200);
    });
  });

  describe('GET /api/todos/deleted/list', () => {
    beforeEach(async () => {
      // Create and delete multiple todos
      for (let i = 1; i <= 3; i++) {
        const response = await request(app)
          .post('/api/todos')
          .set('Authorization', `Bearer ${token}`)
          .send({ title: `Todo ${i}` });

        const todoId = response.body.data.todo._id;

        await request(app)
          .delete(`/api/todos/${todoId}`)
          .set('Authorization', `Bearer ${token}`);
      }
    });

    it('should get all soft-deleted todos', async () => {
      const response = await request(app)
        .get('/api/todos/deleted/list')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.todos).toHaveLength(3);
    });

    it('should support pagination for deleted todos', async () => {
      const response = await request(app)
        .get('/api/todos/deleted/list?page=1&limit=2')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.todos).toHaveLength(2);
      expect(response.body.data.pagination.page).toBe(1);
    });
  });
});
