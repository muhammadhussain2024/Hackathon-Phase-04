require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Todo = require('../src/models/Todo');
const logger = require('../src/utils/logger');
const config = require('../src/config/env');

const seed = async () => {
  try {
    // Connect to database
    await mongoose.connect(config.mongodb.uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    logger.info('[SEED] Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Todo.deleteMany({});
    logger.info('[SEED] Cleared existing data');

    // Create test users
    const users = await User.insertMany([
      {
        email: 'user1@example.com',
        username: 'user1',
        password: 'Test@12345',
        role: 'user',
        isActive: true,
      },
      {
        email: 'user2@example.com',
        username: 'user2',
        password: 'Test@12345',
        role: 'user',
        isActive: true,
      },
      {
        email: 'admin@example.com',
        username: 'admin',
        password: 'Admin@12345',
        role: 'admin',
        isActive: true,
      },
    ]);

    logger.info(`[SEED] Created ${users.length} users`);

    // Create test todos for first user
    const todos = await Todo.insertMany([
      {
        userId: users[0]._id,
        title: 'Complete project proposal',
        description: 'Finish the Q2 project proposal document',
        status: 'in-progress',
        priority: 'high',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        tags: ['work', 'important'],
      },
      {
        userId: users[0]._id,
        title: 'Review code changes',
        description: 'Review PR #234 and provide feedback',
        status: 'pending',
        priority: 'high',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        tags: ['work', 'code-review'],
      },
      {
        userId: users[0]._id,
        title: 'Update documentation',
        description: 'Update API documentation for new endpoints',
        status: 'pending',
        priority: 'medium',
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        tags: ['documentation'],
      },
      {
        userId: users[0]._id,
        title: 'Buy groceries',
        description: 'Milk, eggs, bread, chicken',
        status: 'pending',
        priority: 'low',
        tags: ['personal', 'shopping'],
      },
      {
        userId: users[0]._id,
        title: 'Completed project',
        description: 'This was a great project',
        status: 'completed',
        priority: 'high',
        tags: ['completed'],
      },
      {
        userId: users[1]._id,
        title: 'Learn Kubernetes',
        description: 'Complete Kubernetes course',
        status: 'in-progress',
        priority: 'urgent',
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        tags: ['learning', 'devops'],
      },
    ]);

    logger.info(`[SEED] Created ${todos.length} todos`);

    // Log seed summary
    logger.info('[SEED] ✅ Seed completed successfully');
    logger.info('[SEED] Test users:');
    users.forEach((user) => {
      logger.info(`  - ${user.email} (${user.username}) [${user.role}]`);
    });
    logger.info('[SEED] Test data ready for development/testing');

    process.exit(0);
  } catch (error) {
    logger.error('[SEED] Seed error:', error.message);
    process.exit(1);
  }
};

// Run seed
seed();
