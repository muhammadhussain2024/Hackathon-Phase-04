const mongoose = require('mongoose');

// Test database setup
const testDbUri = 'mongodb://localhost:27017/phase4-todo-test';

// Setup for all tests
beforeAll(async () => {
  if (process.env.NODE_ENV !== 'test') {
    process.env.NODE_ENV = 'test';
  }
  process.env.MONGODB_URI = testDbUri;
}, 30000);

// Cleanup after all tests
afterAll(async () => {
  try {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  } catch (error) {
    console.error('Error during test cleanup:', error);
  }
}, 30000);

// Cleanup between test suites
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
});
