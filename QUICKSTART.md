# Quick Start Guide

Get Phase 4 Todo Backend running in minutes!

## 🚀 30-Second Quick Start

```bash
# Clone and setup
git clone <repo-url>
cd phase4-kubernetes
npm install
cp .env.example .env

# Run with Docker Compose
docker-compose up -d

# Visit
open http://localhost:5000/api-docs
```

## ✅ Prerequisites

- Node.js 16+
- MongoDB 5+ (or use Docker)
- Docker & Docker Compose (optional)
- Git

## 🛠️ Setup Options

### Option 1: Docker Compose (Recommended for Development)

**Fastest setup - includes MongoDB**

```bash
# Clone project
git clone <repo-url> && cd phase4-kubernetes

# Start all services
docker-compose up -d

# Check services
docker-compose ps

# View logs
docker-compose logs -f api

# Access
- API: http://localhost:5000
- Docs: http://localhost:5000/api-docs
- MongoDB: localhost:27017 (admin/password)
- Mongo Express: http://localhost:8081
```

### Option 2: Local Development

**If you have MongoDB running locally**

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start server
npm run dev

# Server runs on http://localhost:5000
```

### Option 3: Production (Kubernetes)

**For production deployment**

```bash
# Build image
docker build -t phase4-api:4.0.0 .

# Deploy to Kubernetes
kubectl apply -f k8s/

# Check deployment
kubectl get pods
kubectl get svc

# Access API
kubectl port-forward svc/phase4-api 5000:80
```

---

## 🔐 Authentication Flow

### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "user123",
    "password": "Test@12345"
  }'
```

Response:
```json
{
  "success": true,
  "data": {
    "user": { "_id": "...", "email": "user@example.com", ... },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Test@12345"
  }'
```

Save the `token` for authenticated requests.

### Use Token in Requests

```bash
curl -H "Authorization: Bearer <YOUR_TOKEN>" \
  http://localhost:5000/api/todos
```

---

## 📝 Todo Operations

### Create Todo

```bash
curl -X POST http://localhost:5000/api/todos \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "priority": "high",
    "dueDate": "2024-02-28T00:00:00Z",
    "tags": ["shopping", "personal"]
  }'
```

### Get All Todos (with Filtering)

```bash
# Get all todos
curl -H "Authorization: Bearer <TOKEN>" \
  http://localhost:5000/api/todos

# Filter by status
curl -H "Authorization: Bearer <TOKEN>" \
  "http://localhost:5000/api/todos?status=pending"

# Filter by priority
curl -H "Authorization: Bearer <TOKEN>" \
  "http://localhost:5000/api/todos?priority=high"

# Pagination
curl -H "Authorization: Bearer <TOKEN>" \
  "http://localhost:5000/api/todos?page=1&limit=10"

# Search
curl -H "Authorization: Bearer <TOKEN>" \
  "http://localhost:5000/api/todos?search=groceries"

# Sorting
curl -H "Authorization: Bearer <TOKEN>" \
  "http://localhost:5000/api/todos?sort=-createdAt"

# Combined
curl -H "Authorization: Bearer <TOKEN>" \
  "http://localhost:5000/api/todos?status=pending&priority=high&page=1&limit=10&sort=-dueDate"
```

### Get Single Todo

```bash
curl -H "Authorization: Bearer <TOKEN>" \
  http://localhost:5000/api/todos/{TODO_ID}
```

### Update Todo

```bash
curl -X PUT http://localhost:5000/api/todos/{TODO_ID} \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in-progress",
    "priority": "urgent"
  }'
```

### Delete Todo (Soft Delete)

```bash
curl -X DELETE http://localhost:5000/api/todos/{TODO_ID} \
  -H "Authorization: Bearer <TOKEN>"
```

### Delete Todo (Hard Delete)

```bash
curl -X DELETE "http://localhost:5000/api/todos/{TODO_ID}?hardDelete=true" \
  -H "Authorization: Bearer <TOKEN>"
```

### Restore Deleted Todo

```bash
curl -X POST http://localhost:5000/api/todos/{TODO_ID}/restore \
  -H "Authorization: Bearer <TOKEN>"
```

### Get Deleted Todos

```bash
curl -H "Authorization: Bearer <TOKEN>" \
  http://localhost:5000/api/todos/deleted/list
```

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage

# Specific test file
npm test -- auth.test.js

# Specific test case
npm test -- --testNamePattern="register"
```

---

## 📊 API Documentation

**Interactive Swagger UI:**
http://localhost:5000/api-docs

Features:
- Try API endpoints directly
- View request/response schemas
- Learn authentication
- Test endpoints with real data

---

## ❤️ Health Checks

### Basic Health

```bash
curl http://localhost:5000/api/health
```

### Kubernetes Liveness Probe

```bash
curl http://localhost:5000/api/health/live
```

### Kubernetes Readiness Probe

```bash
curl http://localhost:5000/api/health/ready
```

### Detailed Metrics

```bash
curl http://localhost:5000/api/health/detailed
```

---

## 📊 Logs

### View Logs (Docker Compose)

```bash
# API logs
docker-compose logs -f api

# MongoDB logs
docker-compose logs -f mongodb

# All logs
docker-compose logs -f
```

### View Logs (Local)

```bash
# Combined logs
tail -f logs/combined.log

# Error logs
tail -f logs/error.log

# Grep for specific errors
grep ERROR logs/combined.log
```

### Log Levels

- **debug** - Detailed development info
- **info** - Normal operations (production)
- **warn** - Warning messages
- **error** - Error messages

---

## 🔄 Testing with Postman

### Import API Collection

1. Open Postman
2. Click "Import"
3. Create requests for each endpoint
4. Set Authorization header for authenticated requests
5. Save as collection

### Example: Create Todo Request

**POST** `http://localhost:5000/api/todos`

**Headers:**
```
Authorization: Bearer <TOKEN>
Content-Type: application/json
```

**Body:**
```json
{
  "title": "Learn Phase 4",
  "description": "Master the todo API",
  "priority": "high",
  "tags": ["learning"]
}
```

---

## 🐛 Troubleshooting

### Port 5000 Already in Use

```bash
# Find process
lsof -i :5000

# Kill process
kill -9 <PID>
```

### MongoDB Connection Error

```bash
# Check MongoDB running
docker-compose ps

# If down, restart
docker-compose restart mongodb

# Check connection string in .env
cat .env | grep MONGODB_URI
```

### Tests Failing

```bash
# Ensure MongoDB running
mongosh

# Clear test database
docker-compose exec mongodb mongosh --eval "db.dropDatabase()"

# Run tests again
npm test
```

### High Memory Usage

```bash
# Check memory
curl http://localhost:5000/api/health/detailed | jq '.process.memory'

# Restart
docker-compose restart api
```

---

## 📚 Learn More

- **Full Documentation:** See [README.md](README.md)
- **Deployment Guide:** See [DEPLOYMENT.md](DEPLOYMENT.md)
- **Architecture:** See [ARCHITECTURE.md](ARCHITECTURE.md)
- **Production Guide:** See [PRODUCTION_GUIDE.md](PRODUCTION_GUIDE.md)
- **API Docs:** http://localhost:5000/api-docs

---

## 🚀 Next Steps

1. ✅ Get the API running (you're here!)
2. Create a user and get a token
3. Create your first todo
4. Explore all CRUD operations
5. Read full documentation
6. Deploy to production
7. Set up monitoring

---

## 💡 Pro Tips

```bash
# Save credentials to file for easy testing
echo "TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@example.com","password":"Test@12345"}' | jq -r '.data.token')" > .session

source .session
curl -H "Authorization: Bearer $TOKEN" http://localhost:5000/api/todos

# Watch logs in real-time
npm install -g nodemon
nodemon --exec tail -f logs/combined.log --ext "log"

# View API performance
curl http://localhost:5000/api/health/detailed | jq '.process'

# Test rate limiting
for i in {1..150}; do curl http://localhost:5000/api/todos; done
```

---

## 📞 Need Help?

1. Check logs: `docker-compose logs -f api`
2. Check API docs: http://localhost:5000/api-docs
3. Review error responses
4. Read full documentation
5. Check [Troubleshooting](README.md#troubleshooting) section

---

**Version:** 4.0.0  
**Status:** Production Ready ✅  
**Updated:** February 16, 2024

