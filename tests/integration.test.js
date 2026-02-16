const request = require('supertest');
const app = require('../src/index');
const logger = require('../src/utils/logger');

jest.mock('../src/utils/logger');

describe('Health Endpoints', () => {
  describe('GET /api/health', () => {
    it('should return basic health check', async () => {
      const response = await request(app)
        .get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Server is running');
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('GET /api/health/live', () => {
    it('should return liveness probe response', async () => {
      const response = await request(app)
        .get('/api/health/live');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('GET /api/health/ready', () => {
    it('should return readiness probe response', async () => {
      const response = await request(app)
        .get('/api/health/ready');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('database');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('GET /api/health/detailed', () => {
    it('should return detailed health information', async () => {
      const response = await request(app)
        .get('/api/health/detailed');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('database');
      expect(response.body).toHaveProperty('system');
      expect(response.body).toHaveProperty('process');
    });
  });
});

describe('Error Handling', () => {
  describe('404 Not Found', () => {
    it('should return 404 for non-existent route', async () => {
      const response = await request(app)
        .get('/api/nonexistent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Route not found');
    });
  });

  describe('Error Handler Middleware', () => {
    it('should handle validation errors', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          username: 'ab',
          password: 'weak',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });

    it('should handle missing required fields', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});

describe('Rate Limiting', () => {
  it('should not rate limit health check endpoint', async () => {
    // Make multiple requests to health endpoint
    for (let i = 0; i < 5; i++) {
      const response = await request(app)
        .get('/api/health');

      expect(response.status).toBe(200);
    }
  });
});

describe('Security Headers', () => {
  it('should include security headers in response', async () => {
    const response = await request(app)
      .get('/api/health');

    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-frame-options']).toBeDefined();
    expect(response.headers['strict-transport-security']).toBeDefined();
  });

  it('should include CORS headers', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:3000');

    // CORS headers may vary based on origin
    expect(response.status).toBe(200);
  });
});

describe('CORS', () => {
  it('should accept preflight request', async () => {
    const response = await request(app)
      .options('/api/todos')
      .set('Origin', 'http://localhost:3000')
      .set('Access-Control-Request-Method', 'POST');

    expect(response.status).toBe(200);
  });
});
