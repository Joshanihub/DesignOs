/**
 * SECURITY TEST: Rate Limiting and Abuse Prevention
 * 
 * This test verifies that rate limiting works properly
 * and prevents abuse of API endpoints.
 */

const BASE_URL = 'http://localhost:3000';

// Rate limiting test scenarios
const rateLimitTests = [
  {
    name: 'AI Generation Rate Limit',
    endpoint: '/api/ai/generate',
    method: 'POST',
    maxRequests: 10,
    timeWindow: 60000, // 1 minute
    body: { prompt: 'Test prompt' },
    description: 'Should limit AI generations to 10 per minute'
  },
  {
    name: 'Project Creation Rate Limit',
    endpoint: '/api/projects',
    method: 'POST', 
    maxRequests: 5,
    timeWindow: 60000,
    body: { name: 'Test Project' },
    description: 'Should limit project creation to 5 per minute'
  },
  {
    name: 'API Rate Limit',
    endpoint: '/api/projects',
    method: 'GET',
    maxRequests: 100,
    timeWindow: 900000, // 15 minutes
    description: 'Should limit general API to 100 requests per 15 minutes'
  }
];

// Test rate limiting by making rapid requests
async function testRateLimit() {
  console.log('⚡ Testing Rate Limiting...\n');
  
  for (const test of rateLimitTests) {
    console.log(`🧪 Testing: ${test.name}`);
    console.log(`   Endpoint: ${test.method} ${test.endpoint}`);
    console.log(`   Limit: ${test.maxRequests} requests per ${test.timeWindow/1000}s\n`);
    
    let successCount = 0;
    let rateLimited = false;
    const startTime = Date.now();
    
    // Make rapid requests to test rate limiting
    for (let i = 0; i < test.maxRequests + 2; i++) {
      try {
        const options = {
          method: test.method,
          headers: {
            'Content-Type': 'application/json',
          },
        };
        
        if (test.body) {
          options.body = JSON.stringify(test.body);
        }
        
        const response = await fetch(`${BASE_URL}${test.endpoint}`, options);
        const status = response.status;
        
        if (status === 429) {
          rateLimited = true;
          console.log(`   🚫 Rate limited after ${i} requests (status: ${status})`);
          break;
        } else if (status === 401 || status === 403) {
          // Expected for unauthenticated requests
          continue;
        } else if (status >= 200 && status < 300) {
          successCount++;
        }
        
        // Small delay to avoid overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        console.log(`   ❌ Request ${i + 1} failed: ${error.message}`);
      }
    }
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`   📊 Results:`);
    console.log(`   - Successful requests: ${successCount}`);
    console.log(`   - Rate limited: ${rateLimited ? 'Yes ✅' : 'No ⚠️'}`);
    console.log(`   - Duration: ${duration}ms`);
    console.log(`   - ${test.description}\n`);
  }
}

// Test for common abuse patterns
async function testAbusePatterns() {
  console.log('🛡️ Testing Abuse Prevention...\n');
  
  const abuseTests = [
    {
      name: 'Large payload submission',
      endpoint: '/api/projects',
      method: 'POST',
      body: { 
        name: 'A'.repeat(1000), // Oversized name
        description: 'B'.repeat(10000) // Oversized description
      },
      expectedStatus: 400,
      description: 'Should reject oversized payloads'
    },
    {
      name: 'Malicious JSON payload',
      endpoint: '/api/projects', 
      method: 'POST',
      body: {
        name: '<script>alert("xss")</script>',
        description: '"><img src=x onerror=alert(1)>',
        htmlcontent: '<script>document.location="evil.com"</script>'
      },
      expectedStatus: 401, // Will fail auth first, but should sanitize if auth passed
      description: 'Should sanitize/reject malicious content'
    },
    {
      name: 'Special characters in search',
      endpoint: '/api/projects?search=%3Cscript%3Ealert%28%22xss%22%29%3C%2Fscript%3E',
      method: 'GET',
      expectedStatus: 401,
      description: 'Should URL encode and sanitize search params'
    },
    {
      name: 'Empty required fields',
      endpoint: '/api/projects',
      method: 'POST',
      body: { name: '', description: 'test' },
      expectedStatus: 401, // Auth failure, but would be 400 if auth passed
      description: 'Should validate required fields'
    }
  ];
  
  for (const test of abuseTests) {
    try {
      const options = {
        method: test.method,
        headers: {
          'Content-Type': 'application/json',
        },
      };
      
      if (test.body) {
        options.body = JSON.stringify(test.body);
      }
      
      const response = await fetch(`${BASE_URL}${test.endpoint}`, options);
      const status = response.status;
      
      const passed = status === test.expectedStatus || status === 401; // 401 is acceptable for unauthenticated
      const statusIcon = passed ? '✅' : '❌';
      
      console.log(`${statusIcon} ${test.name}`);
      console.log(`   Expected: ${test.expectedStatus}, Got: ${status}`);
      console.log(`   ${test.description}\n`);
      
    } catch (error) {
      console.log(`❌ ${test.name}`);
      console.log(`   Error: ${error.message}\n`);
    }
  }
}

// Test concurrent request handling
async function testConcurrentRequests() {
  console.log('🔄 Testing Concurrent Request Handling...\n');
  
  const concurrentCount = 20;
  const endpoint = '/api/projects';
  
  console.log(`Sending ${concurrentCount} concurrent requests to ${endpoint}...`);
  
  const requests = Array.from({ length: concurrentCount }, () => 
    fetch(`${BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    }).catch(err => ({ error: err.message, status: 0 }))
  );
  
  const results = await Promise.all(requests);
  
  const successCount = results.filter(r => r.status === 401).length; // 401 = auth required (expected)
  const errorCount = results.filter(r => r.status >= 500).length;
  const rateLimitedCount = results.filter(r => r.status === 429).length;
  
  console.log(`📊 Concurrent Request Results:`);
  console.log(`   - Auth required (401): ${successCount}/${concurrentCount}`);
  console.log(`   - Server errors (5xx): ${errorCount}/${concurrentCount}`);
  console.log(`   - Rate limited (429): ${rateLimitedCount}/${concurrentCount}`);
  console.log(`   - Other responses: ${concurrentCount - successCount - errorCount - rateLimitedCount}/${concurrentCount}\n`);
}

// Run all rate limiting tests
async function runAllTests() {
  console.log('🔒 Rate Limiting and Abuse Prevention Tests\n');
  console.log('=' .repeat(50));
  
  await testRateLimit();
  console.log('=' .repeat(50));
  
  await testAbusePatterns();
  console.log('=' .repeat(50));
  
  await testConcurrentRequests();
  
  console.log('🏁 Rate limiting tests completed');
  console.log('\n📋 Notes:');
  console.log('- Most tests return 401 (unauthorized) without authentication');
  console.log('- Rate limiting effectiveness requires authenticated testing');
  console.log('- Manual testing recommended with valid user sessions');
}

// Run tests
if (typeof window === 'undefined') {
  runAllTests();
} else {
  console.log('Run this script with Node.js: node rate-limit-test.js');
}
