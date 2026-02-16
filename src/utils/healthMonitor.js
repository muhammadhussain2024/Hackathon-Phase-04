const os = require('os');
const { getDBHealth } = require('../config/database');
const logger = require('./logger');

const startTime = Date.now();

class HealthMonitor {
  async getSystemHealth() {
    try {
      const dbHealth = await getDBHealth();
      const uptime = Math.floor((Date.now() - startTime) / 1000);
      const memoryUsage = process.memoryUsage();
      const cpuUsage = process.cpuUsage();

      return {
        status: dbHealth.status === 'connected' ? 'healthy' : 'degraded',
        timestamp: new Date().toISOString(),
        uptime: `${uptime}s`,
        database: {
          status: dbHealth.status,
          readyState: dbHealth.readyState,
        },
        system: {
          node: process.version,
          platform: `${os.platform()} ${os.arch()}`,
          uptime: `${Math.floor(os.uptime())}s`,
          loadAverage: os.loadavg(),
          cpus: os.cpus().length,
          memory: {
            total: `${(os.totalmem() / 1024 / 1024).toFixed(2)}MB`,
            free: `${(os.freemem() / 1024 / 1024).toFixed(2)}MB`,
            used: `${((os.totalmem() - os.freemem()) / 1024 / 1024).toFixed(2)}MB`,
          },
        },
        process: {
          memory: {
            heapUsed: `${(memoryUsage.heapUsed / 1024 / 1024).toFixed(2)}MB`,
            heapTotal: `${(memoryUsage.heapTotal / 1024 / 1024).toFixed(2)}MB`,
          },
          cpu: {
            user: `${(cpuUsage.user / 1000000).toFixed(4)}s`,
            system: `${(cpuUsage.system / 1000000).toFixed(4)}s`,
          },
        },
      };
    } catch (error) {
      logger.error('[HEALTH] Health check error:', error.message);

      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error.message,
      };
    }
  }

  async getLivenessProbe() {
    try {
      const dbHealth = await getDBHealth();
      return {
        status: dbHealth.status === 'connected' ? 'alive' : 'dead',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      logger.error('[HEALTH] Liveness probe error:', error.message);
      return {
        status: 'dead',
        error: error.message,
      };
    }
  }

  async getReadinessProbe() {
    try {
      const dbHealth = await getDBHealth();
      return {
        status: dbHealth.status === 'connected' ? 'ready' : 'not-ready',
        database: dbHealth.status,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      logger.error('[HEALTH] Readiness probe error:', error.message);
      return {
        status: 'not-ready',
        database: 'error',
        error: error.message,
      };
    }
  }
}

module.exports = new HealthMonitor();
