# Phase 4 - Deployment Guide

Production-ready deployment guide for the Todo Backend API.

## Table of Contents

1. [Local Development Setup](#local-development-setup)
2. [Docker Deployment](#docker-deployment)
3. [Kubernetes Deployment](#kubernetes-deployment)
4. [Environment Configuration](#environment-configuration)
5. [Database Setup](#database-setup)
6. [Monitoring and Health Checks](#monitoring-and-health-checks)
7. [Scaling and Performance](#scaling-and-performance)
8. [Security Best Practices](#security-best-practices)
9. [Troubleshooting](#troubleshooting)
10. [Production Checklist](#production-checklist)

---

## Local Development Setup

### Prerequisites

- Node.js >= 16.0.0
- npm >= 8.0.0
- MongoDB >= 5.0
- Git

### Installation

```bash
# Clone repository
git clone <repository-url>
cd phase4-kubernetes

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Update .env with your local values
# MONGODB_URI=mongodb://localhost:27017/phase4-todo
# JWT_SECRET=your-local-secret-key
```

### Running Locally

```bash
# Start MongoDB (if running locally)
mongod

# Start development server
npm run dev

# Server will run on http://localhost:5000
# API Docs available at http://localhost:5000/api-docs
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

---

## Docker Deployment

### Building Docker Image

```bash
# Build image
docker build -t phase4-todo-api:latest .

# Build with specific tag
docker build -t phase4-todo-api:4.0.0 .

# Build with no cache
docker build --no-cache -t phase4-todo-api:latest .
```

### Running with Docker Compose

```bash
# Start all services
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f api

# Stop services
docker-compose down

# Remove volumes (WARNING: deletes data)
docker-compose down -v
```

### Accessing Services

- API: http://localhost:5000
- API Docs: http://localhost:5000/api-docs
- MongoDB Express: http://localhost:8081
- MongoDB: mongodb://admin:password@localhost:27017

### Stopping and Restarting

```bash
# Stop services
docker-compose stop

# Restart services
docker-compose restart

# Restart specific service
docker-compose restart api

# View logs
docker-compose logs -f

# Remove containers and volumes
docker-compose down -v
```

---

## Kubernetes Deployment

### Prerequisites

- kubectl >= 1.24
- Kubernetes cluster >= 1.24
- Container registry access (Docker Hub, ECR, GCR, etc.)

### Build and Push Image

```bash
# Build image
docker build -t your-registry/phase4-todo-api:4.0.0 .

# Push to registry
docker push your-registry/phase4-todo-api:4.0.0
```

### Deploy to Kubernetes

```bash
# Create namespace (optional)
kubectl create namespace phase4
kubectl config set-context --current --namespace=phase4

# Apply ConfigMaps and Secrets
kubectl apply -f k8s/mongodb-statefulset.yaml

# Apply MongoDB StatefulSet
kubectl apply -f k8s/mongodb-statefulset.yaml

# Apply API Deployment
kubectl apply -f k8s/api-deployment.yaml

# Check deployment status
kubectl rollout status deployment/phase4-api

# Get all resources
kubectl get all

# Get detailed info
kubectl describe deployment phase4-api
```

### Accessing Services

```bash
# Port forward to access API
kubectl port-forward svc/phase4-api 5000:80

# Port forward to MongoDB
kubectl port-forward svc/mongodb 27017:27017

# Check deployment logs
kubectl logs -f deployment/phase4-api

# Check pod logs
kubectl logs -f pod/phase4-api-xxxxx
```

### Scaling

```bash
# Scale deployment
kubectl scale deployment phase4-api --replicas=5

# Manual scale using edit
kubectl edit deployment phase4-api
```

### Updating Deployment

```bash
# Update image
kubectl set image deployment/phase4-api api=your-registry/phase4-todo-api:4.0.1

# Rollout status
kubectl rollout status deployment/phase4-api

# Rollback if needed
kubectl rollout undo deployment/phase4-api
```

### Deleting Resources

```bash
# Delete deployment
kubectl delete deployment phase4-api

# Delete all resources in namespace
kubectl delete all --all -n phase4

# Delete namespace
kubectl delete namespace phase4
```

---

## Environment Configuration

### Development (.env)

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/phase4-todo
JWT_SECRET=dev-secret-key
LOG_LEVEL=debug
```

### Production (.env)

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://admin:password@db-server:27017/phase4-todo?authSource=admin
JWT_SECRET=strong-random-secret-key-minimum-32-chars
JWT_EXPIRE=7d
LOG_LEVEL=info
RATE_LIMIT_WINDOW_MS=15
RATE_LIMIT_MAX_REQUESTS=100
MASK_SENSITIVE_DATA=true
```

### Environment Variable Reference

| Variable | Description | Default | Example |
|----------|-----------|---------|---------|
| NODE_ENV | Environment type | development | production |
| PORT | API port | 5000 | 8080 |
| MONGODB_URI | MongoDB connection string | - | mongodb://localhost:27017/db |
| JWT_SECRET | JWT signing secret | - | strong-random-key |
| JWT_EXPIRE | Token expiration time | 7d | 24h |
| LOG_LEVEL | Logging level | debug | info, error, warn |
| RATE_LIMIT_WINDOW_MS | Rate limit window in minutes | 15 | 30 |
| RATE_LIMIT_MAX_REQUESTS | Max requests per window | 100 | 50 |
| CORS_ORIGIN | Allowed CORS origin | http://localhost:3000 | https://example.com |

---

## Database Setup

### MongoDB Installation

#### Mac (Homebrew)

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

#### Linux (Ubuntu/Debian)

```bash
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/7.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-7.0.list
apt-get update
apt-get install -y mongodb-org
systemctl start mongod
```

### Database Initialization

```bash
# Connect to MongoDB
mongosh

# Create admin user
db.createUser({
  user: 'admin',
  pwd: 'password',
  roles: ['root']
})

# Switch to application database
use phase4-todo

# Create application user
db.createUser({
  user: 'app_user',
  pwd: 'app_password',
  roles: ['readWrite']
})

# Verify indexes
db.todos.getIndexes()
db.users.getIndexes()
```

### Backup and Restore

```bash
# Backup database
mongodump --uri "mongodb://admin:password@localhost:27017/phase4-todo?authSource=admin" \
  --out ./backup

# Restore database
mongorestore --uri "mongodb://admin:password@localhost:27017/phase4-todo?authSource=admin" \
  --dir ./backup/phase4-todo
```

---

## Monitoring and Health Checks

### Health Endpoints

#### Basic Health Check
```bash
curl http://localhost:5000/api/health
```

Response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-02-16T10:00:00.000Z"
}
```

#### Liveness Probe (K8s)
```bash
curl http://localhost:5000/api/health/live
```

#### Readiness Probe (K8s)
```bash
curl http://localhost:5000/api/health/ready
```

#### Detailed Health
```bash
curl http://localhost:5000/api/health/detailed
```

### Monitoring Logs

```bash
# View combined logs
tail -f logs/combined.log

# View error logs
tail -f logs/error.log

# View with grep
tail -f logs/combined.log | grep ERROR

# Search with timestamp
grep "2024-02-16" logs/combined.log
```

### Prometheus Metrics Integration

To integrate with Prometheus, add to your monitoring stack:

```yaml
# prometheus.yml
scrape_configs:
  - job_name: 'phase4-api'
    static_configs:
      - targets: ['localhost:5000']
    metrics_path: '/metrics'
```

---

## Scaling and Performance

### Horizontal Scaling

#### Docker Compose
```bash
# Scale using docker-compose
docker-compose up -d --scale api=5
```

#### Kubernetes
```bash
# Scale using kubectl
kubectl scale deployment phase4-api --replicas=10

# Auto-scaling (HPA)
kubectl autoscale deployment phase4-api --min=3 --max=10
```

### Load Balancing

#### Docker Compose (Traefik)
```yaml
services:
  api:
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.api.rule=Host(`api.example.com`)"
```

#### Kubernetes (Ingress)
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: phase4-api-ingress
spec:
  rules:
  - host: api.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: phase4-api
            port:
              number: 80
```

### Performance Optimization

1. **Database Indexing** - Already implemented on frequently queried fields
2. **Response Compression** - Enabled with gzip
3. **Rate Limiting** - Configured per endpoint
4. **Connection Pooling** - Mongoose handles automatically
5. **Caching** - Implement Redis for session/data caching if needed

---

## Security Best Practices

### 1. Environment Variables

- Never commit `.env` files
- Use strong, randomly generated secrets (minimum 32 chars for JWT_SECRET)
- Rotate secrets regularly
- Use different secrets for dev/staging/production

### 2. HTTPS/TLS

```bash
# Generate self-signed certificate for testing
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes

# Configure in Kubernetes with TLS
kubectl create secret tls phase4-tls --cert=cert.pem --key=key.pem
```

### 3. Secret Management

Use secret management tools:
- HashiCorp Vault
- AWS Secrets Manager
- Google Secret Manager
- Azure Key Vault

### 4. Authentication & Authorization

- Enforce strong passwords (minimum 8 chars, mixed case, numbers, symbols)
- Implement JWT refresh tokens for long sessions
- Rate limit authentication endpoints
- Log authentication failures

### 5. Data Protection

- Enable MongoDB authentication
- Use encryption at rest
- Use encryption in transit (TLS/SSL)
- Implement data sanitization (mongoSanitize)
- Protect against XSS (middleware implemented)

### 6. Network Security

- Use Network Policies in Kubernetes
- Implement WAF (Web Application Firewall)
- Use private container registry
- Implement Pod Security Policies

### 7. Container Security

- Run as non-root user (implemented)
- Use minimal base images (Alpine Linux)
- Scan images for vulnerabilities
- Implement resource limits

```bash
# Scan Docker image for vulnerabilities
trivy image phase4-todo-api:latest
```

---

## Troubleshooting

### MongoDB Connection Issues

```bash
# Check MongoDB is running
mongosh --eval "db.adminCommand('ping')"

# Check connection string
# Verify username/password
# Verify database name
# Check network connectivity
```

### Slow Queries

```bash
# Enable profiling
mongosh
db.setProfilingLevel(1, { slowms: 100 })

# View slow queries
db.system.profile.find({ millis: { $gt: 100 } }).pretty()
```

### High Memory Usage

```bash
# Check heap usage
curl http://localhost:5000/api/health/detailed | jq '.process.memory'

# Clear logs if too large
rm logs/*.log
```

### Pod Crashes in Kubernetes

```bash
# Check pod logs
kubectl logs pod/phase4-api-xxxxx

# Check events
kubectl describe pod phase4-api-xxxxx

# Check resource limits
kubectl top pods

# Check node resources
kubectl top nodes
```

### Connection Pool Issues

```bash
# Monitor active connections
mongosh
db.aggregate([{ $currentOp: {} }])

# Kill idle connections
db.killOp(opid)
```

---

## Production Checklist

- [ ] Use strong JWT_SECRET (minimum 32 random characters)
- [ ] Enable MongoDB authentication
- [ ] Configure HTTPS/TLS
- [ ] Set LOG_LEVEL to 'info'
- [ ] Enable rate limiting
- [ ] Configure CORS for your domain
- [ ] Set up monitoring and alerts
- [ ] Enable database backups
- [ ] Configure log rotation
- [ ] Set resource limits in Kubernetes
- [ ] Use container image scanning
- [ ] Implement health checks
- [ ] Configure auto-scaling
- [ ] Set up incident response
- [ ] Document runbooks
- [ ] Test disaster recovery
- [ ] Implement DDoS protection
- [ ] Configure WAF
- [ ] Enable audit logging
- [ ] Regular security updates

---

## Additional Resources

- [Express Best Practices](https://expressjs.com/en/advanced/best-practices-security.html)
- [MongoDB Security](https://docs.mongodb.com/manual/security/)
- [Kubernetes Security](https://kubernetes.io/docs/concepts/security/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

---

## Support

For issues or questions:
1. Check application logs: `logs/combined.log`
2. Check error logs: `logs/error.log`
3. Review API documentation: http://localhost:5000/api-docs
4. Check GitHub issues
5. Contact DevOps team

