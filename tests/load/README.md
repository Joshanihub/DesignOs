# DesignOS Load Testing Suite

Comprehensive load testing infrastructure for DesignOS deployment readiness.

## Prerequisites

Install k6:
```bash
# macOS
brew install k6

# Windows
choco install k6

# Linux
sudo apt-get update && sudo apt-get install k6

# Or download from https://k6.io/docs/getting-started/installation/
```

Install dependencies:
```bash
cd tests/load
npm install
```

## Test Types

### 1. Smoke Test
Quick health check of critical endpoints.
```bash
npm run test:load:smoke
```

### 2. Load Test
Gradual ramp-up to 1000 concurrent users.
```bash
npm run test:load
```

### 3. Stress Test
Test system behavior beyond normal capacity.
```bash
npm run test:load:stress
```

### 4. Spike Test
Sudden traffic spikes to test resilience.
```bash
npm run test:load:spike
```

### 5. Soak Test
Extended duration test for memory leaks and stability.
```bash
npm run test:load:soak
```

## Environment Configuration

### Local Development
```bash
npm run test:load
# Uses http://localhost:3000 by default
```

### Staging Environment
```bash
npm run test:load:staging
# Uses https://staging.designos.com
```

### Production Environment
```bash
npm run test:load:production
# Uses https://designos.com
```

### Custom Environment
```bash
BASE_URL=https://your-env.designos.com k6 run k6-config.js
```

## Test Scenarios

### Critical User Flows Tested:
1. **Homepage Load** - Basic accessibility and performance
2. **API Health Check** - Service availability
3. **AI Generation** - Core AI functionality
4. **Projects API** - Data retrieval operations
5. **Authentication** - User login flows

### Performance Thresholds:
- **Response Time**: 95th percentile < 500ms (normal), < 1000ms (stress)
- **Error Rate**: < 1% (normal), < 20% (stress)
- **Throughput**: Handle 1000+ concurrent users
- **Availability**: 99.9% uptime

## Monitoring & Reporting

### Generate HTML Report
```bash
npm run test:load:report
```

### Real-time Monitoring
```bash
# Monitor with k6 cloud
k6 login cloud
k6 run --out cloud k6-config.js

# Monitor with InfluxDB + Grafana
k6 run --out influxdb=http://localhost:8086/k6 k6-config.js
```

## Test Data

### Authentication
- Test users with predefined credentials
- Simulates realistic user behavior

### AI Generation Prompts
- Variety of design prompts
- Tests AI model performance under load

### User Behavior Simulation
- Realistic think times (1-4 seconds)
- Random user selection
- Mixed request patterns

## Performance Targets

### Phase 1 Goals:
- [ ] 1000 concurrent users
- [ ] < 500ms 95th percentile response time
- [ ] < 1% error rate under normal load
- [ ] 99.9% uptime

### Success Metrics:
- **Performance**: Lighthouse scores 95+
- **Reliability**: 99.9% uptime, <100ms API response
- **Scalability**: Handle 10,000+ concurrent users
- **Security**: Zero critical vulnerabilities

## Troubleshooting

### Common Issues:
1. **Connection Refused** - Ensure application is running
2. **High Error Rates** - Check application logs for errors
3. **Slow Response** - Monitor database and external API calls
4. **Memory Issues** - Check for memory leaks in extended tests

### Debug Commands:
```bash
# Verbose output
k6 run --vus 10 --duration 30s k6-config.js -v

# Debug specific requests
k6 run --http-debug k6-config.js

# Check system resources
k6 run --system-tags k6-config.js
```

## Integration with CI/CD

### GitHub Actions Example:
```yaml
name: Load Tests
on: [push, pull_request]
jobs:
  load-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup k6
        run: |
          sudo apt-key adv --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
          echo "deb https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
          sudo apt-get update
          sudo apt-get install k6
      - name: Run load tests
        run: |
          cd tests/load
          npm install
          npm run test:load:smoke
```

## Next Steps

1. **Baseline Establishment** - Run tests to establish performance baseline
2. **Load Testing** - Execute full load test suite
3. **Performance Optimization** - Address bottlenecks identified
4. **Production Validation** - Test against production environment
5. **Monitoring Setup** - Implement continuous monitoring

## Results Interpretation

### Key Metrics:
- **http_req_duration** - Request response times
- **http_req_failed** - Failed request percentage
- **vus** - Virtual users active
- **iterations** - Total iterations completed
- **data_received** - Total data downloaded

### Performance Analysis:
- Look for response time degradation under load
- Monitor error rates as user count increases
- Check for memory leaks in extended tests
- Identify bottlenecks in specific endpoints

This load testing suite ensures DesignOS meets enterprise-grade performance requirements for production deployment.
