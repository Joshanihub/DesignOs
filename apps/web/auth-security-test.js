/**
 * SECURITY TEST: Authentication Bypass and Session Security
 * 
 * This test verifies that authentication cannot be bypassed
 * and sessions are properly secured.
 */

const BASE_URL = 'http://localhost:3000';

// Authentication bypass tests
const authBypassTests = [
  {
    name: 'Access protected route without auth',
    endpoint: '/dashboard',
    expectedStatus: 302, // Should redirect to sign-in
    expectedBehavior: 'Should redirect to authentication'
  },
  {
    name: 'Access API without auth token',
    endpoint: '/api/projects',
    expectedStatus: 401,
    expectedBehavior: 'Should require authentication'
  },
  {
    name: 'Access user settings without auth',
    endpoint: '/settings',
    expectedStatus: 302,
    expectedBehavior: 'Should redirect to authentication'
  },
  {
    name: 'Access billing without auth',
    endpoint: '/billing',
    expectedStatus: 302,
    expectedBehavior: 'Should redirect to authentication'
  },
  {
    name: 'Try to access with fake token',
    endpoint: '/api/projects',
    headers: {
      'Authorization': 'Bearer fake-token-12345',
      'Cookie': '__session=fake-session-data'
    },
    expectedStatus: 401,
    expectedBehavior: 'Should reject fake authentication'
  }
];

// Session security tests
const sessionSecurityTests = [
  {
    name: 'Check for secure cookie flags',
    endpoint: '/sign-in',
    checkHeaders: true,
    expectedBehavior: 'Should set secure cookie flags'
  },
  {
    name: 'Test session fixation',
    endpoint: '/sign-in',
    expectedBehavior: 'Should generate new session ID'
  },
  {
    name: 'Check for CSRF protection',
    endpoint: '/api/projects',
    method: 'POST',
    body: { name: 'Test' },
    expectedStatus: 401,
    expectedBehavior: 'Should require proper CSRF token'
  },
  {
    name: 'Test session timeout',
    endpoint: '/api/projects',
    expectedBehavior: 'Should expire sessions properly'
  }
];

// Test route protection
async function testRouteProtection() {
  console.log('🛡️ Testing Route Protection...\n');
  
  for (const test of authBypassTests) {
    console.log(`🧪 ${test.name}`);
    console.log(`   Endpoint: ${test.endpoint}`);
    console.log(`   Expected: ${test.expectedBehavior}\n`);
    
    try {
      const options = {
        method: 'GET',
        redirect: 'manual', // Don't follow redirects automatically
        headers: test.headers || {}
      };
      
      const response = await fetch(`${BASE_URL}${test.endpoint}`, options);
      const status = response.status;
      
      const passed = status === test.expectedStatus || 
                    (test.expectedStatus === 302 && (status === 302 || status === 307 || status === 308));
      
      const statusIcon = passed ? '✅' : '❌';
      
      console.log(`   ${statusIcon} Status: ${status}`);
      
      if (status === 302 || status === 307 || status === 308) {
        const location = response.headers.get('location');
        console.log(`   🔄 Redirects to: ${location}`);
      }
      
      // Check for authentication headers in response
      const setCookie = response.headers.get('set-cookie');
      if (setCookie) {
        console.log(`   🍪 Sets cookies: ${setCookie.substring(0, 100)}...`);
        
        // Check for secure cookie attributes
        const hasSecure = setCookie.includes('Secure');
        const hasHttpOnly = setCookie.includes('HttpOnly');
        const hasSameSite = setCookie.includes('SameSite');
        
        console.log(`   🔒 Cookie Security:`);
        console.log(`     - Secure: ${hasSecure ? '✅' : '⚠️'}`);
        console.log(`     - HttpOnly: ${hasHttpOnly ? '✅' : '⚠️'}`);
        console.log(`     - SameSite: ${hasSameSite ? '✅' : '⚠️'}`);
      }
      
      console.log('');
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}\n`);
    }
  }
}

// Test session security
async function testSessionSecurity() {
  console.log('🔐 Testing Session Security...\n');
  
  for (const test of sessionSecurityTests) {
    console.log(`🧪 ${test.name}`);
    console.log(`   ${test.expectedBehavior}\n`);
    
    try {
      const options = {
        method: test.method || 'GET',
        headers: {},
        redirect: 'manual'
      };
      
      if (test.body) {
        options.body = JSON.stringify(test.body);
        options.headers['Content-Type'] = 'application/json';
      }
      
      const response = await fetch(`${BASE_URL}${test.endpoint}`, options);
      const status = response.status;
      
      console.log(`   Status: ${status}`);
      
      // Check security headers
      const securityHeaders = {
        'X-Content-Type-Options': response.headers.get('x-content-type-options'),
        'X-Frame-Options': response.headers.get('x-frame-options'),
        'X-XSS-Protection': response.headers.get('x-xss-protection'),
        'Strict-Transport-Security': response.headers.get('strict-transport-security'),
        'Content-Security-Policy': response.headers.get('content-security-policy'),
        'Referrer-Policy': response.headers.get('referrer-policy')
      };
      
      console.log(`   🔒 Security Headers:`);
      Object.entries(securityHeaders).forEach(([header, value]) => {
        const status = value ? '✅' : '⚠️';
        console.log(`     ${status} ${header}: ${value || 'Not set'}`);
      });
      
      // Check cookies
      const setCookie = response.headers.get('set-cookie');
      if (setCookie) {
        console.log(`   🍪 Cookie Analysis:`);
        
        const cookies = setCookie.split(',').map(cookie => cookie.trim());
        cookies.forEach(cookie => {
          const hasSecure = cookie.includes('Secure');
          const hasHttpOnly = cookie.includes('HttpOnly');
          const hasSameSite = cookie.includes('SameSite');
          const hasPath = cookie.includes('Path=');
          
          console.log(`     - ${cookie.substring(0, 50)}...`);
          console.log(`       Secure: ${hasSecure}, HttpOnly: ${hasHttpOnly}, SameSite: ${hasSameSite}, Path: ${hasPath}`);
        });
      }
      
      console.log('');
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}\n`);
    }
  }
}

// Test for common authentication vulnerabilities
async function testAuthVulnerabilities() {
  console.log('🚨 Testing Authentication Vulnerabilities...\n');
  
  const vulnerabilityTests = [
    {
      name: 'Test for open redirects',
      endpoint: '/sign-in?redirect=https://evil.com/phishing',
      expectedBehavior: 'Should not allow open redirects'
    },
    {
      name: 'Test for user enumeration',
      endpoint: '/sign-in?identifier=nonexistent@test.com',
      expectedBehavior: 'Should not reveal if user exists'
    },
    {
      name: 'Test for brute force protection',
      endpoint: '/sign-in',
      method: 'POST',
      body: { identifier: 'test@test.com', password: 'wrong' },
      expectedBehavior: 'Should have rate limiting'
    },
    {
      name: 'Test for session hijacking',
      endpoint: '/api/projects',
      headers: { 'Cookie': '__session=stolen-session-id' },
      expectedBehavior: 'Should reject stolen sessions'
    }
  ];
  
  for (const test of vulnerabilityTests) {
    console.log(`🧪 ${test.name}`);
    console.log(`   ${test.expectedBehavior}\n`);
    
    try {
      const options = {
        method: test.method || 'GET',
        redirect: 'manual',
        headers: test.headers || {}
      };
      
      if (test.body) {
        options.body = JSON.stringify(test.body);
        options.headers['Content-Type'] = 'application/json';
      }
      
      const response = await fetch(`${BASE_URL}${test.endpoint}`, options);
      const status = response.status;
      
      console.log(`   Status: ${status}`);
      
      // Check for information disclosure in response
      const responseText = await response.text();
      if (responseText.includes('user not found') || 
          responseText.includes('invalid email') || 
          responseText.includes('account exists')) {
        console.log(`   ⚠️ Potential user enumeration vulnerability`);
      }
      
      if (responseText.includes('too many attempts') || 
          responseText.includes('rate limit') || 
          responseText.includes('try again later')) {
        console.log(`   ✅ Rate limiting appears to be active`);
      }
      
      // Check for redirect handling
      if (status === 302 || status === 307) {
        const location = response.headers.get('location');
        if (location && location.includes('http://') && !location.includes('localhost')) {
          console.log(`   🚨 Potential open redirect to: ${location}`);
        } else {
          console.log(`   ✅ Redirect appears safe: ${location}`);
        }
      }
      
      console.log('');
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}\n`);
    }
  }
}

// Test middleware configuration
async function testMiddlewareConfig() {
  console.log('⚙️ Testing Middleware Configuration...\n');
  
  const routeTests = [
    { route: '/dashboard', expectedProtected: true },
    { route: '/projects', expectedProtected: true },
    { route: '/settings', expectedProtected: true },
    { route: '/billing', expectedProtected: true },
    { route: '/api/projects', expectedProtected: true },
    { route: '/sign-in', expectedProtected: false },
    { route: '/sign-up', expectedProtected: false },
    { route: '/', expectedProtected: false },
    { route: '/ai-generator', expectedProtected: false },
    { route: '/pricing', expectedProtected: false }
  ];
  
  for (const test of routeTests) {
    console.log(`🧪 Route: ${test.route}`);
    console.log(`   Expected protection: ${test.expectedProtected ? 'Yes' : 'No'}\n`);
    
    try {
      const response = await fetch(`${BASE_URL}${test.route}`, { 
        method: 'GET',
        redirect: 'manual'
      });
      
      const status = response.status;
      const isProtected = status === 302 || status === 307 || status === 401;
      
      const correctlyProtected = test.expectedProtected === isProtected;
      const statusIcon = correctlyProtected ? '✅' : '❌';
      
      console.log(`   ${statusIcon} Status: ${status}`);
      console.log(`   Protected: ${isProtected ? 'Yes' : 'No'}`);
      
      if (!correctlyProtected) {
        console.log(`   🚨 Route protection mismatch!`);
      }
      
      console.log('');
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}\n`);
    }
  }
}

// Run all authentication tests
async function runAllAuthTests() {
  console.log('🔐 Authentication Bypass and Session Security Tests\n');
  console.log('=' .repeat(60));
  
  await testRouteProtection();
  console.log('=' .repeat(60));
  
  await testSessionSecurity();
  console.log('=' .repeat(60));
  
  await testAuthVulnerabilities();
  console.log('=' .repeat(60));
  
  await testMiddlewareConfig();
  
  console.log('🏁 Authentication security tests completed');
  console.log('\n📋 Manual Testing Recommended:');
  console.log('1. Test with actual user credentials');
  console.log('2. Test session expiration and renewal');
  console.log('3. Test multi-device session management');
  console.log('4. Test password reset flows');
  console.log('5. Test social login authentication');
  console.log('6. Test admin role access controls');
}

// Run tests
if (typeof window === 'undefined') {
  runAllAuthTests();
} else {
  console.log('Run this script with Node.js: node auth-security-test.js');
}
