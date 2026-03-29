/**
 * SECURITY TEST: API Endpoint Security and Parameter Validation
 * 
 * This test validates API endpoints for proper parameter validation,
 * error handling, and security controls.
 */

const BASE_URL = 'http://localhost:3000';

// API endpoint security tests
const apiSecurityTests = [
  {
    name: 'Projects API - Missing required fields',
    endpoint: '/api/projects',
    method: 'POST',
    payloads: [
      { name: '' }, // Empty name
      { description: 'A'.repeat(2000) }, // Oversized description
      { framework: 'INVALID_FRAMEWORK' }, // Invalid enum
      { name: '<script>alert("xss")</script>' }, // XSS attempt
      { name: 'A'.repeat(200) } // Oversized name
    ],
    expectedBehavior: 'Should validate input and return 400/401'
  },
  {
    name: 'AI Generate API - Invalid parameters',
    endpoint: '/api/ai/generate',
    method: 'POST',
    payloads: [
      { prompt: '' }, // Empty prompt
      { prompt: 'A'.repeat(10000) }, // Oversized prompt
      { mode: 'INVALID_MODE' }, // Invalid mode
      { framework: 'INVALID_FRAMEWORK' }, // Invalid framework
      { prompt: '<script>alert("xss")</script>' } // XSS attempt
    ],
    expectedBehavior: 'Should validate and sanitize inputs'
  },
  {
    name: 'Project Update API - Parameter validation',
    endpoint: '/api/projects/invalid-id',
    method: 'PUT',
    payloads: [
      { name: null }, // Null name
      { isPublished: 'not-a-boolean' }, // Wrong type
      { tags: 'not-an-array' }, // Wrong type
      { metadata: 'not-an-object' } // Wrong type
    ],
    expectedBehavior: 'Should validate parameter types'
  }
];

// Test parameter validation
async function testParameterValidation() {
  console.log('🔍 Testing API Parameter Validation...\n');
  
  for (const test of apiSecurityTests) {
    console.log(`🧪 ${test.name}`);
    console.log(`   ${test.expectedBehavior}\n`);
    
    for (let i = 0; i < test.payloads.length; i++) {
      const payload = test.payloads[i];
      console.log(`   Test ${i + 1}: ${JSON.stringify(payload).substring(0, 80)}...`);
      
      try {
        const response = await fetch(`${BASE_URL}${test.endpoint}`, {
          method: test.method,
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload)
        });
        
        const status = response.status;
        const responseText = await response.text();
        
        console.log(`     Status: ${status}`);
        
        // Analyze response for security issues
        if (status === 500) {
          console.log(`     ⚠️ Server error - check error handling`);
          
          // Check for stack traces in error
          if (responseText.includes('at ') && responseText.includes('(')) {
            console.log(`     🚨 Stack trace exposure detected!`);
          }
        } else if (status === 400) {
          console.log(`     ✅ Proper validation error`);
        } else if (status === 401) {
          console.log(`     ✅ Authentication required (expected)`);
        } else if (status === 200) {
          console.log(`     ⚠️ Request succeeded - check if validation is working`);
        }
        
        // Check for information disclosure
        if (responseText.includes('database') || responseText.includes('SQL') || responseText.includes('internal')) {
          console.log(`     ⚠️ Potential information disclosure`);
        }
        
        console.log('');
        
      } catch (error) {
        console.log(`     ❌ Request failed: ${error.message}\n`);
      }
    }
  }
}

// Test API response security
async function testApiResponseSecurity() {
  console.log('🛡️ Testing API Response Security...\n');
  
  const endpoints = [
    '/api/projects',
    '/api/projects/invalid-id',
    '/api/ai/generate',
    '/api/user/profile',
    '/api/organizations'
  ];
  
  for (const endpoint of endpoints) {
    console.log(`🧪 Testing: ${endpoint}`);
    
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      const status = response.status;
      const responseText = await response.text();
      
      console.log(`   Status: ${status}`);
      console.log(`   Content-Type: ${response.headers.get('content-type')}`);
      
      // Check response structure
      try {
        const jsonResponse = JSON.parse(responseText);
        
        // Check for proper error structure
        if (jsonResponse.error) {
          const hasErrorCode = jsonResponse.error.code;
          const hasErrorMessage = jsonResponse.error.message;
          const hasDetails = jsonResponse.error.details;
          
          console.log(`   ✅ Structured error response`);
          console.log(`     - Error code: ${hasErrorCode ? 'Present' : 'Missing'}`);
          console.log(`     - Error message: ${hasErrorMessage ? 'Present' : 'Missing'}`);
          console.log(`     - Error details: ${hasDetails ? 'Present' : 'Missing'}`);
        }
        
        // Check for metadata
        if (jsonResponse.meta) {
          const hasRequestId = jsonResponse.meta.requestId;
          const hasTimestamp = jsonResponse.meta.timestamp;
          
          console.log(`   ✅ Response metadata present`);
          console.log(`     - Request ID: ${hasRequestId ? 'Present' : 'Missing'}`);
          console.log(`     - Timestamp: ${hasTimestamp ? 'Present' : 'Missing'}`);
        }
        
      } catch (parseError) {
        console.log(`   ⚠️ Non-JSON response: ${responseText.substring(0, 100)}...`);
      }
      
      // Check security headers
      const securityHeaders = {
        'X-Content-Type-Options': response.headers.get('x-content-type-options'),
        'X-Frame-Options': response.headers.get('x-frame-options'),
        'X-XSS-Protection': response.headers.get('x-xss-protection')
      };
      
      const missingHeaders = Object.entries(securityHeaders)
        .filter(([_, value]) => !value)
        .map(([name]) => name);
      
      if (missingHeaders.length > 0) {
        console.log(`   ⚠️ Missing security headers: ${missingHeaders.join(', ')}`);
      }
      
      console.log('');
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}\n`);
    }
  }
}

// Test for API abuse patterns
async function testApiAbusePatterns() {
  console.log('🚨 Testing API Abuse Patterns...\n');
  
  const abuseTests = [
    {
      name: 'Mass parameter submission',
      endpoint: '/api/projects',
      method: 'POST',
      payload: {
        name: 'Test',
        // Add many parameters to test for parameter pollution
        extra1: 'value1',
        extra2: 'value2',
        extra3: 'value3',
        extra4: 'value4',
        extra5: 'value5'
      }
    },
    {
      name: 'Nested object injection',
      endpoint: '/api/projects',
      method: 'POST',
      payload: {
        name: 'Test',
        metadata: {
          nested: {
            deep: {
              value: 'injection'
            }
          }
        }
      }
    },
    {
      name: 'Array parameter injection',
      endpoint: '/api/projects',
      method: 'POST',
      payload: {
        name: 'Test',
        tags: ['tag1', 'tag2', '<script>alert("xss")</script>']
      }
    },
    {
      name: 'Unicode and special characters',
      endpoint: '/api/projects',
      method: 'POST',
      payload: {
        name: '🔥💯🎉 Test with emojis and unicode: \u0000\u0001\u0002',
        description: 'Special chars: !@#$%^&*()[]{}|\\:";\'<>?,./'
      }
    }
  ];
  
  for (const test of abuseTests) {
    console.log(`🧪 ${test.name}`);
    
    try {
      const response = await fetch(`${BASE_URL}${test.endpoint}`, {
        method: test.method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(test.payload)
      });
      
      const status = response.status;
      const responseText = await response.text();
      
      console.log(`   Status: ${status}`);
      
      if (status === 200) {
        console.log(`   ⚠️ Request succeeded - verify if abuse was handled`);
      } else if (status === 400) {
        console.log(`   ✅ Abuse pattern detected and blocked`);
      } else if (status === 401) {
        console.log(`   ✅ Authentication required (expected)`);
      } else if (status === 500) {
        console.log(`   ⚠️ Server error - check for proper error handling`);
      }
      
      // Check for reflected input in response
      if (responseText.includes('<script>') || responseText.includes('javascript:')) {
        console.log(`   🚨 Potential XSS reflection in response!`);
      }
      
      console.log('');
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}\n`);
    }
  }
}

// Test API rate limiting effectiveness
async function testApiRateLimiting() {
  console.log('⏱️ Testing API Rate Limiting Effectiveness...\n');
  
  const rateLimitTest = {
    endpoint: '/api/projects',
    method: 'GET',
    maxRequests: 10,
    testCount: 15
  };
  
  console.log(`🧪 Sending ${rateLimitTest.testCount} rapid requests to ${rateLimitTest.endpoint}`);
  console.log(`   Expected limit: ~${rateLimitTest.maxRequests} requests\n`);
  
  let successCount = 0;
  let rateLimitedCount = 0;
  let errorCount = 0;
  
  for (let i = 0; i < rateLimitTest.testCount; i++) {
    try {
      const response = await fetch(`${BASE_URL}${rateLimitTest.endpoint}`, {
        method: rateLimitTest.method,
        headers: { 'Content-Type': 'application/json' }
      });
      
      const status = response.status;
      
      if (status === 429) {
        rateLimitedCount++;
        console.log(`   Request ${i + 1}: Rate limited (429)`);
      } else if (status === 401) {
        successCount++; // Expected for unauthenticated requests
      } else if (status >= 500) {
        errorCount++;
        console.log(`   Request ${i + 1}: Server error (${status})`);
      } else {
        successCount++;
      }
      
      // Small delay to avoid overwhelming
      await new Promise(resolve => setTimeout(resolve, 50));
      
    } catch (error) {
      errorCount++;
      console.log(`   Request ${i + 1}: Failed - ${error.message}`);
    }
  }
  
  console.log(`\n📊 Rate Limiting Results:`);
  console.log(`   - Auth required (401): ${successCount}`);
  console.log(`   - Rate limited (429): ${rateLimitedCount}`);
  console.log(`   - Server errors (5xx): ${errorCount}`);
  console.log(`   - Total requests: ${rateLimitTest.testCount}`);
  
  if (rateLimitedCount > 0) {
    console.log(`   ✅ Rate limiting appears to be working`);
  } else {
    console.log(`   ⚠️ No rate limiting detected (may require auth)`);
  }
  
  console.log('');
}

// Run all API security tests
async function runAllApiTests() {
  console.log('🔒 API Endpoint Security and Parameter Validation Tests\n');
  console.log('=' .repeat(60));
  
  await testParameterValidation();
  console.log('=' .repeat(60));
  
  await testApiResponseSecurity();
  console.log('=' .repeat(60));
  
  await testApiAbusePatterns();
  console.log('=' .repeat(60));
  
  await testApiRateLimiting();
  
  console.log('🏁 API security tests completed');
  console.log('\n📋 Manual Testing Recommended:');
  console.log('1. Test with authenticated API requests');
  console.log('2. Test file upload endpoints');
  console.log('3. Test admin-only endpoints');
  console.log('4. Test bulk operation endpoints');
  console.log('5. Test webhook security');
  console.log('6. Test API versioning compatibility');
}

// Run tests
if (typeof window === 'undefined') {
  runAllApiTests();
} else {
  console.log('Run this script with Node.js: node api-security-test.js');
}
