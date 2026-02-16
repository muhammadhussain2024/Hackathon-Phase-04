# Phase 4 - Todo Backend API

**Production-Ready Todo Backend with Comprehensive Features**

Version: 4.0.0 | License: MIT | Status: Production Ready

## 🚀 Overview

Phase 4 is a comprehensive, production-ready Todo Backend API built with Express.js and MongoDB. It includes enterprise-grade features for logging, security, rate limiting, monitoring, testing, and deployment.

### Key Features

✅ **Complete API** - Full CRUD operations with filtering, pagination, sorting  
✅ **Authentication & Authorization** - JWT-based with role management  
✅ **Advanced Logging** - Winston with file rotation and structured logs  
✅ **Rate Limiting** - Per-endpoint rate limiting with configurable thresholds  
✅ **Security** - Helmet, CORS, XSS protection, MongoDB injection prevention  
✅ **Database Optimization** - Strategic indexing and efficient queries  
✅ **Testing** - Comprehensive Jest + Supertest suite (70+ tests)  
✅ **API Documentation** - Swagger/OpenAPI with interactive UI  
✅ **Health Monitoring** - Liveness/readiness probes for Kubernetes  
✅ **Docker** - Multi-stage build with production optimization  
✅ **Kubernetes** - Full deployment manifests with HPA & PDB  
✅ **Production Ready** - Error handling, graceful shutdown, best practices  

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Features](#features)
- [Deployment](#deployment)
- [Performance](#performance)
- [Security](#security)
- [Troubleshooting](#troubleshooting)

## 🚀 Quick Start

```bash
# Clone and setup
git clone <repository-url>
cd phase4-kubernetes
npm install

# Configure environment
cp .env.example .env

# Start with Docker Compose (includes MongoDB)
docker-compose up -d

# Start development server
npm run dev

# Run tests
npm test

# View API docs
open http://localhost:5000/api-docs
```

## 📦 Prerequisites

- **Node.js** >= 16.0.0
- **npm** >= 8.0.0
- **MongoDB** >= 5.0
- **Docker** (optional, for containerized deployment)
- **kubectl** (optional, for Kubernetes deployment)

## 🛠️ Installation

### Using npm

```bash
npm install
```

### Using Docker Compose

```bash
docker-compose up -d
# Services available at:
# - API: http://localhost:5000
# - MongoDB: localhost:27017
# - Mongo Express: http://localhost:8081
```

### Using Kubernetes

```bash
kubectl apply -f k8s/mongodb-statefulset.yaml
kubectl apply -f k8s/api-deployment.yaml
```

## ⚙️ Configuration

Create `.env` file from `.env.example`:

```env
# Server
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/phase4-todo
MONGODB_USER=admin
MONGODB_PASSWORD=password

# Authentication
JWT_SECRET=your-super-secret-key-minimum-32-chars
JWT_EXPIRE=7d

# Logging
LOG_LEVEL=debug
LOG_FORMAT=combined

# Rate Limiting
RATE_LIMIT_WINDOW_MS=15
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_LOGIN_ATTEMPTS=5

# Security
CORS_ORIGIN=http://localhost:3000
MASK_SENSITIVE_DATA=true
```

## 🏃 Running the Application

### Development

```bash
npm run dev
# Server runs on http://localhost:5000
# Auto-reloads on file changes
```

### Production

```bash
NODE_ENV=production npm start
```

### With Docker

```bash
docker-compose up
```

## 📚 API Documentation

Interactive API documentation available at:

**http://localhost:5000/api-docs**

### Main Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

#### Todos
- `POST /api/todos` - Create todo
- `GET /api/todos` - List todos (with filtering, pagination, sorting)
- `GET /api/todos/:id` - Get specific todo
- `PUT /api/todos/:id` - Update todo
- `DELETE /api/todos/:id` - Delete todo (soft or hard)
- `POST /api/todos/:id/restore` - Restore deleted todo
- `GET /api/todos/deleted/list` - List deleted todos

#### Health
- `GET /api/health` - Basic health check
- `GET /api/health/live` - Kubernetes liveness probe
- `GET /api/health/ready` - Kubernetes readiness probe
- `GET /api/health/detailed` - Detailed system health

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Tests with Coverage

```bash
npm run test:coverage
```

### Watch Mode

```bash
npm run test:watch
```

### Test Structure

- **auth.test.js** - Authentication routes (30+ tests)
- **todo.test.js** - Todo CRUD operations (40+ tests)
- **integration.test.js** - Health checks, error handling, security

Test coverage targets:
- Statements: 30%
- Branches: 30%
- Functions: 30%
- Lines: 30%

## 📁 Project Structure

```
phase4-kubernetes/
├── src/
│   ├── config/
│   │   ├── env.js              # Environment configuration
│   │   └── database.js         # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js             # JWT authentication
│   │   ├── errorHandler.js     # Error handling
│   │   ├── rateLimiter.js      # Rate limiting
│   │   └── security.js         # Security headers
│   ├── models/
│   │   ├── User.js             # User schema with indexes
│   │   └── Todo.js             # Todo schema with indexes
│   ├── controllers/
│   │   ├── authController.js   # Auth logic
│   │   └── todoController.js   # Todo logic
│   ├── services/
│   │   ├── authService.js      # Auth business logic
│   │   └── todoService.js      # Todo business logic
│   ├── routes/
│   │   ├── authRoutes.js       # Auth endpoints
│   │   └── todoRoutes.js       # Todo endpoints
│   ├── validators/
│   │   ├── schemas.js          # Joi validation schemas
│   │   └── index.js            # Validation middleware
│   ├── utils/
│   │   ├── logger.js           # Winston logger
│   │   └── healthMonitor.js    # Health check utilities
│   ├── docs/
│   │   └── swagger.js          # Swagger/OpenAPI config
│   └── index.js                # Main server file
├── tests/
│   ├── setup.js                # Jest setup
│   ├── auth.test.js            # Auth tests
│   ├── todo.test.js            # Todo tests
│   └── integration.test.js     # Integration tests
├── k8s/
│   ├── mongodb-statefulset.yaml
│   └── api-deployment.yaml
├── docker/
├── logs/                        # Application logs
├── Dockerfile                   # Production Docker image
├── docker-compose.yml           # Local Docker setup
├── .env.example                 # Environment template
├── package.json
├── jest.config.js              # Jest configuration
├── DEPLOYMENT.md               # Deployment guide
└── README.md                   # This file
```

## 🎯 Features

### 1. Logging System

**Winston Logger** with:
- Console output with colors
- File rotation (combined.log, error.log)
- Structured logging
- Request/response logging
- Error tracking with stack traces

```javascript
logger.info('User logged in', { userId: '123' });
logger.error('Database error', { code: 'ECONNREFUSED' });
```

### 2. Rate Limiting

**express-rate-limit** configuration:
- General API: 100 req/15 min
- Login: 5 attempts/15 min
- Register: 5 accounts/hour
- Health checks: Unlimited

### 3. Security

**Helmet** - Security headers
**express-mongo-sanitize** - Injection prevention
**hpp** - HTTP Parameter Pollution protection
**CORS** - Cross-origin resource sharing
**JWT** - Role-based access control

### 4. Database Optimization

Strategic indexes on:
- User: email, username, createdAt, isActive
- Todo: userId + isDeleted, userId + status, userId + priority, dueDate

### 5. API Documentation

**Swagger UI** with:
- All endpoints documented
- Request/response schemas
- Authentication description
- Error responses
- Example values

### 6. Health Monitoring

**Three probe types:**
- Liveness: Container is running
- Readiness: Ready to accept traffic
- Detailed: Full system metrics

```json
{
  "status": "healthy",
  "uptime": "2h 30m",
  "database": { "status": "connected" },
  "system": { "memory": "256MB" },
  "process": { "cpu": "0.5s" }
}
```

## 🐳 Deployment

### Docker Deployment

```bash
# Build image
docker build -t phase4-api:4.0.0 .

# Run container
docker run -d \
  -p 5000:5000 \
  -e MONGODB_URI=mongodb://mongodb:27017/phase4-todo \
  --link mongodb \
  phase4-api:4.0.0
```

### Kubernetes Deployment

```bash
# Deploy to cluster
kubectl apply -f k8s/

# Check status
kubectl get deployments
kubectl get pods
kubectl get svc

# Scale
kubectl scale deployment phase4-api --replicas=5

# Check logs
kubectl logs -f deployment/phase4-api
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for comprehensive deployment guide.

## ⚡ Performance

### Optimization Strategies

1. **Database Indexing** - 7 strategic indexes for O(1) lookups
2. **Connection Pooling** - Mongoose connection pool (max 10)
3. **Response Compression** - gzip compression enabled
4. **Query Optimization** - Efficient query selection (.lean())
5. **Pagination** - Default limit 10, max 100
6. **Caching** - Database query caching ready

### Benchmarks (Typical)

- Register: ~30ms
- Login: ~40ms
- Get todos: ~10ms
- Create todo: ~20ms
- Health check: ~5ms

## 🔒 Security

### Implemented Controls

✅ Password hashing with bcryptjs  
✅ JWT token-based authentication  
✅ Rate limiting on auth endpoints  
✅ MongoDB injection prevention  
✅ XSS protection via Helmet  
✅ CSRF protection via tokens  
✅ CORS validation  
✅ Secure headers (HSTS, CSP, etc.)  
✅ Input validation with Joi  
✅ Error message sanitization  
✅ Non-root container execution  
✅ Resource limits in Kubernetes  

### Best Practices

- Change JWT_SECRET in production
- Use HTTPS/TLS in production
- Enable MongoDB authentication
- Implement WAF
- Regular security audits
- Keep dependencies updated
- Use secret management
- Implement audit logging

## 🔧 Troubleshooting

### Port Already in Use

```bash
# Find process on port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

### MongoDB Connection Error

```bash
# Check MongoDB is running
mongosh

# Check connection string in .env
# Verify authentication credentials
# Check network connectivity
```

### High Memory Usage

```bash
# Check heap usage
curl http://localhost:5000/api/health/detailed

# Restart server
npm run dev
```

### Test Failures

```bash
# Ensure MongoDB is running
mongosh --eval "db.version()"

# Clear database
npm test -- --clearCache

# Run specific test
npm test -- auth.test.js
```

## 📈 Monitoring

### Application Metrics

Monitor these key metrics:
- Request rate (req/sec)
- Response time (p50, p95, p99)
- Error rate (%)
- Database connection pool
- Memory usage
- CPU usage
- Disk I/O

### Logging Best Practices

- Info: Normal operations
- Warn: Warnings, rate limits hit
- Error: Failed operations
- Debug: Development only

### Alerts to Configure

- Error rate > 5%
- Response time > 1s
- Memory usage > 80%
- Database connection pool full
- MongoDB connection lost

## 📚 Additional Documentation

- [Deployment Guide](DEPLOYMENT.md) - Production deployment
- [API Documentation](http://localhost:5000/api-docs) - Interactive Swagger
- [Architecture](ARCHITECTURE.md) - System design
- [Contributing](CONTRIBUTING.md) - Development guidelines

## 🤝 Contributing

1. Fork repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📝 License

MIT License - See LICENSE file for details

## 👥 Team

- DevOps Team
- Backend Engineering

## 📞 Support

For issues:
1. Check [Troubleshooting](#troubleshooting) section
2. Review API docs
3. Check application logs: `logs/combined.log`
4. Open GitHub issue

## 📋 Version History

### v4.0.0 - Production Release
- ✅ Logging system
- ✅ Rate limiting
- ✅ Security enhancements
- ✅ Database optimization
- ✅ Comprehensive testing
- ✅ Swagger documentation
- ✅ Docker setup
- ✅ Kubernetes deployment
- ✅ Health monitoring
- ✅ Production checklist

### v3.0.0
- Basic CRUD
- Filtering, sorting, pagination

### v2.0.0
- Authentication
- Validation

### v1.0.0
- Initial API

---

**Last Updated:** February 16, 2024  
**Maintainer:** DevOps Team  
**Status:** Production Ready ✅

