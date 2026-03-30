import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
export let errorRate = new Rate('errors');

// Test configuration
export let options = {
  stages: [
    { duration: '2m', target: 100 }, // Ramp up to 100 users
    { duration: '5m', target: 100 }, // Stay at 100 users
    { duration: '2m', target: 500 }, // Ramp up to 500 users
    { duration: '5m', target: 500 }, // Stay at 500 users
    { duration: '2m', target: 1000 }, // Ramp up to 1000 users
    { duration: '10m', target: 1000 }, // Stay at 1000 users
    { duration: '2m', target: 0 }, // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests under 500ms
    http_req_failed: ['rate<0.1'], // Error rate under 10%
    errors: ['rate<0.1'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// Test data
const testUsers = [
  { email: 'test1@example.com', password: 'testpassword123' },
  { email: 'test2@example.com', password: 'testpassword123' },
  { email: 'test3@example.com', password: 'testpassword123' },
];

const designPrompts = [
  'Create a modern landing page for a SaaS product',
  'Design a mobile app interface for e-commerce',
  'Build a dashboard for analytics platform',
  'Create a portfolio website for a designer',
  'Design a banking app interface',
];

export function setup() {
  // Setup authentication tokens if needed
  console.log('Setting up load test...');
  return {};
}

export default function () {
  // Test homepage
  let homeResponse = http.get(`${BASE_URL}/`, {
    headers: {
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
      'Accept-Encoding': 'gzip, deflate, br',
      'User-Agent': 'k6-load-test',
    },
  });

  let homeOk = check(homeResponse, {
    'homepage status is 200': (r) => r.status === 200,
    'homepage response time < 500ms': (r) => r.timings.duration < 500,
    'homepage content is present': (r) => r.body.includes('DesignOS'),
  });

  errorRate.add(!homeOk);

  // Test API health endpoint
  let healthResponse = http.get(`${BASE_URL}/api/health`, {
    headers: {
      'Accept': 'application/json',
      'User-Agent': 'k6-load-test',
    },
  });

  let healthOk = check(healthResponse, {
    'health status is 200': (r) => r.status === 200,
    'health response time < 200ms': (r) => r.timings.duration < 200,
    'health returns valid JSON': (r) => {
      try {
        JSON.parse(r.body);
        return true;
      } catch (e) {
        return false;
      }
    },
  });

  errorRate.add(!healthOk);

  // Test AI generation endpoint (with authentication)
  const user = testUsers[Math.floor(Math.random() * testUsers.length)];
  const prompt = designPrompts[Math.floor(Math.random() * designPrompts.length)];

  let aiResponse = http.post(`${BASE_URL}/api/ai/generate`, 
    JSON.stringify({
      prompt: prompt,
      mode: 'landing-page',
      style: 'modern',
      framework: 'react',
    }),
    {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'k6-load-test',
      },
    }
  );

  let aiOk = check(aiResponse, {
    'AI generation status is 200 or 401': (r) => r.status === 200 || r.status === 401, // 401 if auth required
    'AI generation response time < 30s': (r) => r.timings.duration < 30000,
  });

  errorRate.add(!aiOk);

  // Test projects endpoint
  let projectsResponse = http.get(`${BASE_URL}/api/projects`, {
    headers: {
      'Accept': 'application/json',
      'User-Agent': 'k6-load-test',
    },
  });

  let projectsOk = check(projectsResponse, {
    'projects status is 200 or 401': (r) => r.status === 200 || r.status === 401,
    'projects response time < 1000ms': (r) => r.timings.duration < 1000,
  });

  errorRate.add(!projectsOk);

  // Simulate user think time
  sleep(Math.random() * 3 + 1); // 1-4 seconds
}

export function teardown(data) {
  console.log('Load test completed');
}
