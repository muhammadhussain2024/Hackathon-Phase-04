const mongoose = require('mongoose');
const logger = require('../utils/logger');
const config = require('./env');

let dbConnection = null;

const connectDB = async () => {
  try {
    logger.info(`[DATABASE] Connecting to MongoDB at ${config.mongodb.uri}`);

    const connection = await mongoose.connect(config.mongodb.uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    dbConnection = connection;
    logger.info('[DATABASE] MongoDB connected successfully');
    return connection;
  } catch (error) {
    logger.error('[DATABASE] MongoDB connection error:', error.message);
    throw error;
  }
};

const disconnectDB = async () => {
  try {
    if (dbConnection) {
      await mongoose.disconnect();
      dbConnection = null;
      logger.info('[DATABASE] MongoDB disconnected');
    }
  } catch (error) {
    logger.error('[DATABASE] MongoDB disconnection error:', error.message);
    throw error;
  }
};

const getDBHealth = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      const adminDb = mongoose.connection.db.admin();
      await adminDb.ping();
      return { status: 'connected', readyState: mongoose.connection.readyState };
    }
    return { status: 'disconnected', readyState: mongoose.connection.readyState };
  } catch (error) {
    logger.error('[DATABASE] Health check error:', error.message);
    return { status: 'error', readyState: mongoose.connection.readyState };
  }
};

module.exports = {
  connectDB,
  disconnectDB,
  getDBHealth,
};
