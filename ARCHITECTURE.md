# Architecture Documentation

## System Architecture

Phase 4 implements a layered, production-ready microservices pattern with comprehensive observability and security.

```
┌─────────────────────────────────────────────────┐
│           Client Applications                    │
│  (Web, Mobile, Desktop, API Consumers)          │
└────────────────┬──────────────────────────────┘
                 │ HTTPS/TLS
┌────────────────▼──────────────────────────────┐
│         Load Balancer / Ingress                │
│      (Kubernetes/Cloud Provider)               │
└────────────────┬──────────────────────────────┘
                 │ HTTP
┌────────────────▼──────────────────────────────┐
│      API Gateway / Rate Limiter                │
│     express-rate-limit Middleware             │
└────────────────┬──────────────────────────────┘
                 │
┌────────────────▼──────────────────────────────┐
│      Security Middleware Stack                │
│  ├─ Helmet (Security Headers)                │
│  ├─ CORS (Cross-Origin)                      │
│  ├─ mongoSanitize (Injection Protection)     │
│  └─ HPP (Parameter Pollution)                │
└────────────────┬──────────────────────────────┘
                 │
┌────────────────▼──────────────────────────────┐
│      Request Logger & Validation             │
│     (Winston Logger + Joi Validation)        │
└────────────────┬──────────────────────────────┘
                 │
┌────────────────▼──────────────────────────────┐
│      Router Layer                             │
│  ├─ /api/auth (Authentication)               │
│  ├─ /api/todos (Todo Operations)             │
│  └─ /api/health (Monitoring)                 │
└────────────────┬──────────────────────────────┘
                 │
┌────────────────▼──────────────────────────────┐
│      Controller Layer                         │
│   (Request Handling & Response Formatting)    │
└────────────────┬──────────────────────────────┘
                 │
┌────────────────▼──────────────────────────────┐
│      Service Layer                            │
│  (Business Logic & Data Processing)          │
└────────────────┬──────────────────────────────┘
                 │
┌────────────────▼──────────────────────────────┐
│      Data Access Layer                       │
│   (Mongoose Models with Indexes)            │
└────────────────┬──────────────────────────────┘
                 │
┌────────────────▼──────────────────────────────┐
│      MongoDB Database                        │
│   (Replicas, Backups, Monitoring)           │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│         Observability & Monitoring             │
│  ├─ Winston Logger (Application Logs)         │
│  ├─ Health Probes (Liveness/Readiness)      │
│  ├─ Prometheus Metrics (Optional)            │
│  └─ Structured Error Tracking                │
└─────────────────────────────────────────────────┘
```

## Layered Architecture

### 1. Presentation Layer
- **Express Router** - HTTP routing
- **Express Middleware** - Request processing
- **Swagger UI** - API documentation

### 2. API Gateway Layer
- **Rate Limiter** - Prevents abuse
- **Security Middleware** - Headers, CORS, sanitization
- **Request Logger** - Structured logging

### 3. Business Logic Layer
- **Controllers** - Request handling
- **Services** - Business rules
- **Validators** - Input validation

### 4. Data Access Layer
- **Mongoose Models** - Data schemas
- **Database Indexes** - Query optimization
- **Connection Pool** - MongoDB connections

### 5. Infrastructure Layer
- **Database** - MongoDB
- **Container Runtime** - Docker
- **Orchestration** - Kubernetes

## Data Flow Diagram

```
Request
   │
   ▼
┌─────────────────────┐
│ Rate Limit Checker  │ ──X──> Reject (429)
└─────────────────────┘
   │ Pass
   ▼
┌─────────────────────┐
│ Security Middleware │ ──X──> Reject (403)
└─────────────────────┘
   │ Pass
   ▼
┌─────────────────────┐
│ Validation          │ ──X──> Reject (400)
└─────────────────────┘
   │ Pass
   ▼
┌─────────────────────┐
│ Authentication      │ ──X──> Reject (401)
└─────────────────────┘
   │ Pass
   ▼
┌─────────────────────┐
│ Controller          │
│ ├─ Extract params  │
│ └─ Call Service    │
└─────────────────────┘
   │
   ▼
┌─────────────────────┐
│ Service Layer       │
│ ├─ Business Logic  │
│ ├─ Data Processing │
│ └─ Error Handling  │
└─────────────────────┘
   │
   ▼
┌─────────────────────┐
│ MongoDB Query       │
│ ├─ Build Query     │
│ ├─ Apply Indexes   │
│ └─ Fetch Data      │
└─────────────────────┘
   │
   ▼
┌─────────────────────┐
│ Format Response     │
│ ├─ Sanitize Data   │
│ └─ JSON Stringify  │
└─────────────────────┘
   │
   ▼
Client Response (200, 400, 401, etc.)
```

## Database Schema Design

### User Collection

```javascript
{
  _id: ObjectId,
  email: String (unique, indexed),
  username: String (unique, indexed),
  password: String (hashed),
  role: String (enum: ['user', 'admin']),
  isActive: Boolean (indexed),
  lastLogin: Date,
  createdAt: Date (indexed),
  updatedAt: Date
}

Indexes:
- { email: 1 }
- { username: 1 }
- { createdAt: -1 }
- { isActive: 1 }
```

### Todo Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (indexed),
  title: String (max 200),
  description: String (max 2000),
  status: String (enum: ['pending', 'in-progress', 'completed']),
  priority: String (enum: ['low', 'medium', 'high', 'urgent']),
  dueDate: Date,
  tags: [String],
  isDeleted: Boolean,
  deletedAt: Date,
  createdAt: Date (indexed),
  updatedAt: Date
}

Indexes:
- { userId: 1, isDeleted: 1 }
- { userId: 1, status: 1 }
- { userId: 1, priority: 1 }
- { userId: 1, createdAt: -1 }
- { dueDate: 1 }
- { tags: 1 }
- { isDeleted: 1 }
```

## API Contract

### Request Structure

```json
{
  "method": "POST|GET|PUT|DELETE",
  "path": "/api/resource",
  "headers": {
    "Content-Type": "application/json",
    "Authorization": "Bearer <JWT_TOKEN>"
  },
  "body": {
    "field1": "value1",
    "field2": "value2"
  }
}
```

### Response Structure

```json
{
  "success": true/false,
  "message": "Human readable message",
  "data": {
    "resource": {}
  },
  "errors": [
    {
      "field": "fieldName",
      "message": "Error description"
    }
  ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "pages": 10
  }
}
```

## Error Handling Strategy

```
RuntimeError/Validation Error
    │
    ▼
Error Handler Middleware
    │
    ├─ Identify Error Type
    │  ├─ ValidationError → 400
    │  ├─ AuthError → 401/403
    │  ├─ NotFoundError → 404
    │  └─ ServerError → 500
    │
    ├─ Log Error
    │  ├─ Error timestamp
    │  ├─ Request context
    │  ├─ User information
    │  └─ Stack trace (dev only)
    │
    └─ Send Response
       ├─ Status code
       ├─ Error message (sanitized)
       └─ Error details (if available)
```

## Security Security Layers

```
┌─────────────────────────────────────────┐
│  Layer 1: Network Security              │
│  ├─ HTTPS/TLS                           │
│  ├─ WAF (Web Application Firewall)      │
│  ├─ DDoS Protection                     │
│  └─ IP Whitelist/Blacklist              │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Layer 2: Application Security          │
│  ├─ CORS Validation                     │
│  ├─ Rate Limiting                       │
│  ├─ CSRF Token (if needed)              │
│  └─ Security Headers (Helmet)           │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Layer 3: Data Protection               │
│  ├─ Input Sanitization                  │
│  ├─ Injection Prevention                │
│  ├─ XSS Protection                      │
│  └─ Output Encoding                     │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Layer 4: Authentication                │
│  ├─ Password Hashing (bcryptjs)        │
│  ├─ JWT Token Management               │
│  ├─ Role-Based Access Control          │
│  └─ Session Management                 │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Layer 5: Database Security             │
│  ├─ Authentication                      │
│  ├─ Authorization                       │
│  ├─ Encryption at Rest                 │
│  ├─ Encryption in Transit              │
│  └─ Audit Logging                      │
└─────────────────────────────────────────┘
```

## Logging Architecture

```
Application Events
    │
    ▼
Winston Logger
    │
    ├─ Console Output (Development)
    │
    ├─ File Output (combined.log)
    │  ├─ All logs
    │  └─ Auto-rotation (5MB, 5 files)
    │
    ├─ Error Output (error.log)
    │  ├─ Errors only
    │  └─ Stack traces
    │
    ├─ Exception Handler
    │  └─ exceptions.log
    │
    └─ Rejection Handler
       └─ rejections.log
```

## Monitoring & Observability

### Health Check Endpoints

```
/api/health ─────────────────────→ Basic liveness
    │
    ├─ /api/health/live ──────────→ K8s liveness probe
    │
    ├─ /api/health/ready ─────────→ K8s readiness probe
    │
    └─ /api/health/detailed ──────→ Full system metrics
                                    ├─ Uptime
                                    ├─ Memory usage
                                    ├─ DB connection status
                                    ├─ CPU metrics
                                    └─ Process info
```

### Metrics to Monitor

**Performance:**
- Request/sec (throughput)
- Response time (p50, p95, p99)
- Error rate (%)
- API endpoint latency

**Resource Usage:**
- Memory (heap/external)
- CPU usage
- Database connections
- Open file descriptors

**Business:**
- Active users
- Successful authentications
- Failed authentications
- Todos created
- Todos completed

## Deployment Strategies

### Rolling Update (Default)

```
Old Version₁  Old Version₂  Old Version₃
    │              │              │
    ├─ Terminate   │              │
    └─ New Ver.₁   ├─ Terminate   │
                   └─ New Ver.₂   ├─ Terminate
                                  └─ New Ver.₃
    
Result: Zero downtime, gradual transition
```

### Blue-Green Deployment

```
Blue  (Current)  ──→  Stable Traffic
 ↓
Green (New)      ──→  Test Traffic
 ↓
Green (New)      ──→  Switch Traffic
 ↓
Blue  (Old)      ──→  Standby
```

### Canary Deployment

```
Stable (95%)    ──→  Old Version
  ↓
Canary (5%)     ──→  New Version (tests, metrics)
  ↓
Increase %      ──→  Gradually shift traffic
  ↓
Complete (100%) ──→  New Version
```

## Scaling Strategy

### Horizontal Scaling

```
Single Pod
    ↓
Load Balancer (Kubernetes Service)
    ├─ Pod 1 (1 CPU, 256MB RAM)
    ├─ Pod 2 (1 CPU, 256MB RAM)
    ├─ Pod 3 (1 CPU, 256MB RAM)
    └─ ... (Auto-scale 3-10 pods)
```

### Vertical Scaling

```
Current: 1 CPU, 256MB RAM
    ↓
Monitor metrics (CPU > 70%, Memory > 80%)
    ↓
Increase resource limits
    ↓
New: 2 CPU, 512MB RAM
```

## Disaster Recovery

### Backup Strategy

```
Primary DB
    ├─ Continuous backups (hourly)
    ├─ Replicas (3-5 nodes)
    ├─ Cross-region backup
    └─ Point-in-time recovery
```

### Recovery Time Objectives (RTO/RPO)

- **RTO** (Recovery Time Objective): < 1 hour
- **RPO** (Recovery Point Objective): < 15 minutes

### Failover Process

```
Primary Failure Detected
    ↓
Automatic Failover
    ├─ Promote replica
    ├─ Update connection strings
    └─ Notify admins
    ↓
Resume operations
    with temporary
    performance impact
```

## Performance Optimization

### Database Query Optimization

```javascript
// Bad - Scans all documents
db.todos.find({ title: 'Test' })

// Good - Uses index
db.todos.find({ userId: ObjectId(...), status: 'pending' })

// Better - Projection
db.todos.find(
  { userId: ObjectId(...), status: 'pending' },
  { title: 1, status: 1, _id: 1 }
)

// Best - With limit and skip
db.todos
  .find({ userId: ObjectId(...) })
  .limit(10)
  .skip(0)
  .lean()  // Mongoose: Lean objects for faster queries
```

### Caching Strategy

```
Request
    ├─ Check Cache (Redis)
    │  ├─ Hit → Return
    │  └─ Miss → Continue
    ├─ Query Database
    ├─ Update Cache (TTL: 5-30 min)
    └─ Return to Client
```

## Configuration Management

### Environment-Based Configuration

```
Development
  ├─ LOG_LEVEL: debug
  ├─ RATE_LIMIT: High
  └─ CORS: Permissive

Staging
  ├─ LOG_LEVEL: info
  ├─ RATE_LIMIT: Medium
  └─ CORS: Restricted

Production
  ├─ LOG_LEVEL: warn/error
  ├─ RATE_LIMIT: Strict
  └─ CORS: Very restricted
```

---

**Version:** 4.0.0  
**Last Updated:** February 16, 2024

