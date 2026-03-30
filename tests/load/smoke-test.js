import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  vus: 5,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<200'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  // Quick smoke test of critical endpoints
  let responses = http.batch([
    ['GET', `${BASE_URL}/`],
    ['GET', `${BASE_URL}/api/health`],
    ['GET', `${BASE_URL}/api/projects`],
  ]);

  check(responses[0], {
    'homepage is accessible': (r) => r.status === 200,
    'homepage loads fast': (r) => r.timings.duration < 200,
  });

  check(responses[1], {
    'health endpoint works': (r) => r.status === 200,
    'health responds quickly': (r) => r.timings.duration < 100,
  });

  check(responses[2], {
    'projects endpoint accessible': (r) => r.status === 200 || r.status === 401,
  });

  sleep(1);
}
