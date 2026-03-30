import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

export let errorRate = new Rate('errors');

export let options = {
  stages: [
    { duration: '2m', target: 100 }, // Below normal load
    { duration: '5m', target: 100 },
    { duration: '2m', target: 200 }, // Normal load
    { duration: '5m', target: 200 },
    { duration: '2m', target: 300 }, // Beyond normal load
    { duration: '5m', target: 300 },
    { duration: '2m', target: 400 }, // Stress level
    { duration: '5m', target: 400 },
    { duration: '2m', target: 0 }, // Recovery
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'], // More lenient under stress
    http_req_failed: ['rate<0.2'], // Allow more errors under stress
    errors: ['rate<0.2'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  // Test critical user flows under stress
  let response = http.get(`${BASE_URL}/`, {
    tags: { name: 'homepage' },
  });

  let success = check(response, {
    'homepage status is 200': (r) => r.status === 200,
    'homepage response time < 1s': (r) => r.timings.duration < 1000,
  });

  errorRate.add(!success);

  // Test API endpoints
  let apiResponse = http.get(`${BASE_URL}/api/health`, {
    tags: { name: 'health_api' },
  });

  let apiSuccess = check(apiResponse, {
    'API status is 200': (r) => r.status === 200,
    'API response time < 500ms': (r) => r.timings.duration < 500,
  });

  errorRate.add(!apiSuccess);

  sleep(Math.random() * 2 + 1);
}
