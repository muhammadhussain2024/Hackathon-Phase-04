# Production Best Practices & Operations Guide

## 📋 Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Configuration](#environment-configuration)
3. [Database Operations](#database-operations)
4. [Application Monitoring](#application-monitoring)
5. [Performance Tuning](#performance-tuning)
6. [Security Hardening](#security-hardening)
7. [Incident Response](#incident-response)
8. [Backup and Recovery](#backup-and-recovery)
9. [Scaling Guidelines](#scaling-guidelines)
10. [Cost Optimization](#cost-optimization)

---

## Pre-Deployment Checklist

### Security ✅

- [ ] Change `JWT_SECRET` to a strong random value (≥32 chars, mixed case, numbers, symbols)
- [ ] Generate secondary JWT_SECRET for rotating tokens
- [ ] Enable MongoDB authentication
- [ ] Configure database user with limited permissions
- [ ] Enable HTTPS/TLS on load balancer
- [ ] Configure WAF rules
- [ ] Set environment restrictions (no dev/test configs in prod)
- [ ] Remove all `console.log()` statements
- [ ] Audit dependencies for vulnerabilities: `npm audit`
- [ ] Enable security headers (Helmet - already configured)
- [ ] Review CORS origins (no wildcards in production)
- [ ] Configure rate limiting thresholds
- [ ] Enable audit logging on database
- [ ] Test authentication failures
- [ ] Verify password hashing: bcryptjs with salt rounds ≥ 10

### Performance ✅

- [ ] Enable database indexes
- [ ] Test query performance: `db.collection.explain("executionStats")`
- [ ] Set `NODE_ENV=production`
- [ ] Enable response compression
- [ ] Configure connection pooling: `maxPoolSize: 10`
- [ ] Set appropriate timeouts (connect: 5s, socket: 45s)
- [ ] Enable application caching strategy
- [ ] Load test the API (target: 100+ req/s)
- [ ] Optimize Docker image size (target: < 200MB)
- [ ] Configure resource limits in Kubernetes

### Monitoring ✅

- [ ] Set up centralized logging
- [ ] Configure error alerting
- [ ] Set up performance monitoring
- [ ] Configure health check alerts
- [ ] Set database monitoring
- [ ] Enable APM (Application Performance Monitoring)
- [ ] Test alert notifications
- [ ] Create dashboards for key metrics
- [ ] Configure log rotation
- [ ] Set up distributed tracing

### Operational ✅

- [ ] Document runbooks for common issues
- [ ] Train team on deployment process
- [ ] Create incident response plan
- [ ] Establish backup schedule
- [ ] Test disaster recovery
- [ ] Set up log aggregation
- [ ] Configure deployment rollback process
- [ ] Document API endpoints in runbook
- [ ] Create troubleshooting guide
- [ ] Establish on-call schedule

---

## Environment Configuration

### Production Environment Variables

```env
# ===== CORE SETTINGS =====
NODE_ENV=production
PORT=5000

# ===== DATABASE =====
MONGODB_URI=mongodb://app_user:strong-password@db-primary:27017,db-replica1:27017,db-replica2:27017/phase4-todo?replicaSet=rs0&authSource=admin&ssl=true
MONGODB_USER=app_user
MONGODB_PASSWORD=<STRONG_PASSWORD_32_CHARS_MIN>

# ===== SECURITY =====
JWT_SECRET=<STRONG_RANDOM_KEY_32_CHARS_MIN>
JWT_EXPIRE=7d
CORS_ORIGIN=https://app.example.com,https://www.example.com
MASK_SENSITIVE_DATA=true

# ===== LOGGING =====
LOG_LEVEL=info
LOG_FORMAT=json

# ===== RATE LIMITING =====
RATE_LIMIT_WINDOW_MS=15
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_LOGIN_ATTEMPTS=5
RATE_LIMIT_LOGIN_WINDOW_MS=15

# ===== OPTIONAL: APM =====
# NEW_RELIC_LICENSE_KEY=<key>
# DATADOG_API_KEY=<key>
```

### Secret Rotation

```bash
#!/bin/bash
# rotate-secrets.sh

# Generate new JWT_SECRET
NEW_JWT_SECRET=$(openssl rand -base64 32)

# Update in secret manager
kubectl patch secret phase4-todo-secret \
  -p "{\"data\":{\"JWT_SECRET\":\"$(echo -n $NEW_JWT_SECRET | base64 -w0)\"}}"

# Restart pods for new secret to take effect
kubectl rollout restart deployment/phase4-api

echo "Secrets rotated successfully"
```

---

## Database Operations

### Connection Pooling Configuration

```javascript
// src/config/database.js
const mongoOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  maxPoolSize: 10,           // Maximum connections
  minPoolSize: 5,            // Minimum connections
  waitQueueTimeoutMS: 10000, // Wait for connection timeout
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  retryWrites: true,
  retryReads: true,
};
```

### Query Performance Monitoring

```javascript
// Monitor slow queries in MongoDB
db.setProfilingLevel(1, { slowms: 100 })

// View slow queries
db.system.profile.aggregate([
  { $match: { millis: { $gt: 100 } } },
  { $group: {
      _id: "$ns",
      count: { $sum: 1 },
      avgMs: { $avg: "$millis" }
    }
  },
  { $sort: { avgMs: -1 } }
])
```

### Database Maintenance

```bash
#!/bin/bash
# Weekly database maintenance

# Backup
mongodump --uri "$MONGODB_URI" --out /backups/weekly-$(date +%Y%m%d)

# Rebuild indexes
mongosh --eval "db.todos.reIndex(); db.users.reIndex();"

# Compact collection (downtime required)
# db.todos.compact()

# Update statistics
mongosh --eval "db.refreshSessions(); db.collection.stats();"

# Archive old logs
find logs -name "*.log" -mtime +30 -exec gzip {} \;
```

---

## Application Monitoring

### Key Metrics to Monitor

```
Performance:
- Request rate (req/sec): Target ≥ 100
- Response time p50: Target < 100ms
- Response time p95: Target < 500ms
- Response time p99: Target < 1000ms
- Error rate: Target < 0.1%

Resource:
- Memory usage: Alert > 80%
- CPU usage: Alert > 70%
- DB connections: Alert > 8 of 10
- Disk I/O: Monitor for bottlenecks

Business:
- Authentication success rate: Target > 99.9%
- Todo creation rate: Trend analysis
- Active users: Session count
- API availability: Target 99.9%
```

### Sample Prometheus Queries

```prometheus
# Request rate
rate(http_requests_total[5m])

# Error rate
rate(http_requests_total{status=~"5.."}[5m])

# Response time p95
histogram_quantile(0.95, rate(http_request_duration_ms_bucket[5m]))

# Memory usage
process_resident_memory_bytes / 1024 / 1024

# Database connection pool usage
mongodb_connection_pool_current_size / mongodb_connection_pool_max_size
```

### Alert Rules

```yaml
groups:
  - name: phase4-api
    rules:
    - alert: HighErrorRate
      expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.005
      for: 5m
      annotations:
        summary: "High error rate detected"

    - alert: HighMemoryUsage
      expr: process_resident_memory_bytes / 1024 / 1024 > 400
      for: 10m
      annotations:
        summary: "API memory usage too high"

    - alert: DatabaseConnectionPoolFull
      expr: mongodb_connection_pool_current_size >= 9
      for: 5m
      annotations:
        summary: "Database connection pool nearly full"

    - alert: APIDowntime
      expr: up{job="phase4-api"} == 0
      for: 1m
      annotations:
        summary: "API is down"
```

---

## Performance Tuning

### Database Indexing Strategy

```javascript
// Check index usage
db.collection.aggregate([
  { $indexStats: {} }
])

// Monitor index size
db.collection.stats().indexSizes

// Remove unused indexes
db.collection.dropIndex("indexName")
```

### Query Optimization

```javascript
// BEFORE: Slow query
db.todos.find({ title: 'Q', userId: ObjectId(...) })

// AFTER: Optimized with index
db.todos
  .find({ userId: ObjectId(...), title: /Q/ })
  .hint({ userId: 1, title: 1 })
  .lean()
  .limit(10)
  .skip(0)

// Use explain to analyze
db.todos.find(...).explain("executionStats")
```

### Connection Pool Tuning

```javascript
const pool = {
  maxPoolSize: 10,      // Increase if connection pool exhausted
  minPoolSize: 5,       // Keep minimum warm connections
  maxIdleTimeMS: 45000, // Connection timeout
  waitQueueTimeoutMS: 10000, // Time to wait for connection
};

// Monitor pool metrics
mongoose.connection.getClient().topology.s.pool
```

### Caching Strategy

For frequently accessed data:

```javascript
// Add Redis caching layer
const redis = require('redis');
const client = redis.createClient();

// Cache user profile
app.get('/api/users/:id', cacheMiddleware(10 * 60), (req, res) => {
  // Handler
});

function cacheMiddleware(ttl) {
  return async (req, res, next) => {
    const key = `user:${req.params.id}`;
    const cached = await client.get(key);
    if (cached) return res.json(JSON.parse(cached));
    
    res.json = (data) => {
      client.setex(key, ttl, JSON.stringify(data));
      res.send(JSON.stringify(data));
    };
    next();
  };
}
```

---

## Security Hardening

### 1. Secrets Management

```bash
# Never commit .env files
echo ".env" >> .gitignore

# Use HashiCorp Vault
vault kv put secret/phase4 \
  jwt_secret="$(openssl rand -base64 32)" \
  db_password="$(openssl rand -base64 32)"

# Use in Kubernetes with External Secrets Operator
kubectl apply -f - <<EOF
apiVersion: external-secrets.io/v1beta1
kind: SecretStore
metadata:
  name: vault-backend
spec:
  provider:
    vault:
      server: "https://vault.example.com:8200"
      path: "secret"
EOF
```

### 2. Network Policies

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: phase4-api-netpol
spec:
  podSelector:
    matchLabels:
      app: phase4-api
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: default
    ports:
    - protocol: TCP
      port: 5000
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          name: default
    - podSelector:
        matchLabels:
          app: mongodb
    ports:
    - protocol: TCP
      port: 27017
```

### 3. Pod Security Policies

```yaml
apiVersion: policy/v1beta1
kind: PodSecurityPolicy
metadata:
  name: restricted
spec:
  privileged: false
  allowPrivilegeEscalation: false
  requiredDropCapabilities:
  - ALL
  volumes:
  - 'configMap'
  - 'emptyDir'
  - 'projected'
  - 'secret'
  - 'downwardAPI'
  - 'persistentVolumeClaim'
  hostNetwork: false
  hostIPC: false
  hostPID: false
  runAsUser:
    rule: 'MustRunAsNonRoot'
  seLinux:
    rule: 'MustRunAs'
    seLinuxOptions:
      level: 's0:c123,c456'
  readOnlyRootFilesystem: false
```

### 4. Image Security Scanning

```bash
# Scan Docker image
trivy image phase4-api:4.0.0

# High severity vulnerabilities only
trivy image --severity HIGH,CRITICAL phase4-api:4.0.0

# Auto-scan on build
docker build --build-arg SCAN=true .
```

---

## Incident Response

### Incident Response Plan

```
📍 Incident Detection
  ├─ Alert triggered (error rate, downtime, etc.)
  ├─ Alert notification sent
  └─ On-call engineer notified

📍 Initial Response (First 5 min)
  ├─ Acknowledge alert
  ├─ Check dashboard
  ├─ Check logs
  └─ Determine severity

📍 Assessment (5-15 min)
  ├─ Identify root cause
  ├─ Check recent deployments
  ├─ Check database status
  ├─ Check infrastructure
  └─ Establish communication channel

📍 Mitigation (15-30 min)
  ├─ Scale up if under load
  ├─ Restart services if crashed
  ├─ Rollback if recent deployment caused issue
  ├─ Enable bypass/fallback if available
  └─ Keep stakeholders updated

📍 Resolution (30+ min)
  ├─ Apply permanent fix
  ├─ Verify issue resolved
  ├─ Monitor metrics
  └─ Document incident

📍 Post-Incident (within 24 hours)
  ├─ Post-mortem meeting
  ├─ Identify root cause
  ├─ Identify prevention measures
  ├─ Update runbooks
  └─ Share lessons learned
```

### Common Issues & Solutions

| Issue | Symptoms | Resolution |
|-------|----------|-----------|
| Memory leak | Increasing memory, slow response | Restart pods, check for unclosed connections |
| DB connection exhausted | Timeout errors | Increase pool size, check for connection leaks |
| Slow queries | High p99 latency | Check slow query log, add indexes |
| Rate limit hits | 429 errors | Check legitimate traffic patterns, adjust limits |
| Pod crashes | Service unavailable | Check logs, check resource limits |
| Network issues | Connection timeouts | Check network policies, firewalls |

---

## Backup and Recovery

### Backup Strategy

#### Database Backups

```bash
#!/bin/bash
# Daily automated backup

DATE=$(date +%Y-%m-%d)
BACKUP_DIR="/backups/mongodb"

# Full backup
mongodump \
  --uri "mongodb://admin:password@mongodb:27017/phase4-todo?authSource=admin" \
  --out "$BACKUP_DIR/full-$DATE"

# Compress
tar -czf "$BACKUP_DIR/full-$DATE.tar.gz" "$BACKUP_DIR/full-$DATE"

# Upload to S3
aws s3 cp "$BACKUP_DIR/full-$DATE.tar.gz" s3://backups/phase4/

# Cleanup old backups (keep 30 days)
find "$BACKUP_DIR" -name "full-*.tar.gz" -mtime +30 -delete

# Retention: Full backup daily, keep 30 days
# Plus: Continuous replication for point-in-time recovery
```

#### Application Config Backups

```bash
# Backup Kubernetes configs
kubectl get all -o yaml > backup-k8s-config.yaml
kubectl get configmap,secret -o yaml > backup-k8s-secrets.yaml

# Store in Git (encrypted for secrets)
git add backup-k8s-config.yaml
git commit -m "Backup k8s configuration"
```

### Recovery Procedures

```bash
#!/bin/bash
# Restore MongoDB backup

BACKUP_FILE="full-2024-02-16.tar.gz"
RESTORE_DIR="/tmp/restore"

# Extract
tar -xzf "$BACKUP_FILE" -C "$RESTORE_DIR"

# Restore to database
mongorestore \
  --uri "mongodb://admin:password@mongodb:27017?authSource=admin" \
  --dir "$RESTORE_DIR/dump" \
  --drop

# Verify restoration
mongosh --eval "db.todos.countDocuments(); db.users.countDocuments();"
```

---

## Scaling Guidelines

### Horizontal Scaling Decision Tree

```
Monitor Metrics
   ├─ CPU usage > 70% for 10 min?
   │  ├─ YES → Increase replicas by 30-50%
   │  └─ NO  ↓
   ├─ Memory > 80% for 10 min?
   │  ├─ YES → Check for memory leaks, restart pods
   │  └─ NO  ↓
   ├─ Request queue > 100?
   │  ├─ YES → Scale horizontally
   │  └─ NO  ↓
   └─ Response time p95 > 500ms?
      ├─ YES → Scale horizontally or optimize queries
      └─ NO  → No scaling needed
```

### Auto-scaling Configuration

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: phase4-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: phase4-api
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
      - type: Percent
        value: 50
        periodSeconds: 60
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
      - type: Percent
        value: 100
        periodSeconds: 15
```

---

## Cost Optimization

### Resource Right-Sizing

```yaml
# Current: 1 CPU, 256MB (might be over-provisioned)
resources:
  requests:
    cpu: "250m"        # Actual usage
    memory: "256Mi"
  limits:
    cpu: "500m"        # Burst capability
    memory: "512Mi"

# Optimized: 250m CPU, 256MB (reduced from limits)
resources:
  requests:
    cpu: "200m"
    memory: "192Mi"
  limits:
    cpu: "400m"
    memory: "384Mi"
```

### Cost Reduction Strategies

| Strategy | Savings | Implementation |
|----------|---------|-----------------|
| Reserved Instances | 40-60% | Pre-commit compute |
| Spot Instances | 50-90% | For non-critical workloads |
| Auto-shutdown | 20-30% | Stop non-prod at night |
| Data compression | 30-40% | Gzip responses |
| Multi-tenancy | 40-60% | Share resources safely |
| Regional failover | 30-50% | Use cheaper regions |

### Monitoring Costs

```bash
# AWS cost tracking
aws ce get-cost-and-usage \
  --time-period Start=2024-02-01,End=2024-02-28 \
  --granularity MONTHLY \
  --metrics BlendedCost

# GCP cost tracking
gcloud billing accounts list
gcloud compute instances list --format='table(name,MACHINE_TYPE,status,cost)'

# Set cost alerts
# CloudWatch Billing Alarm > Estimate > $500/month
```

---

## Runbook Template

### Issue: High Error Rate

**Symptoms:** Alert triggered for error rate > 1%

**Steps:**

1. Check dashboard: `kubectl logs -f deployment/phase4-api`
2. Count errors: `tail -100 logs/error.log | grep ERROR | wc -l`
3. Check recent changes: `git log --oneline -10`
4. Check DB: `mongosh --eval "db.adminCommand('ping')"`
5. If DB down: Restart MongoDB, restore from backup
6. If API down: `kubectl rollout restart deployment/phase4-api`
7. If recent deployment caused: `kubectl rollout undo deployment/phase4-api`
8. If still not resolved: Scale up, investigate further

**Escalation:** If not resolved in 30 minutes, escalate to senior team

---

## Conclusion

Follow this guide to maintain a robust, secure, and performant production environment.

**Key Takeaways:**
- ✅ Security first (secrets, authentication, encryption)
- ✅ Monitor everything (logs, metrics, availability)
- ✅ Plan for failure (backups, disaster recovery)
- ✅ Optimize continuously (performance, costs)
- ✅ Document everything (runbooks, procedures)

---

**Version:** 4.0.0  
**Last Updated:** February 16, 2024

