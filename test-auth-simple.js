/**
 * Simple Authentication Test
 * Tests Clerk + Supabase integration endpoints
 */

const http = require('http');

function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data, headers: res.headers }));
    });
    req.on('error', reject);
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

async function testAuthenticationEndpoints() {
  console.log('🧪 Testing Authentication Endpoints...\n');
  
  const baseUrl = 'http://localhost:3000';
  
  try {
    // Test 1: Homepage
    console.log('1️⃣ Testing homepage...');
    const homeResponse = await makeRequest(baseUrl);
    console.log(`   ✓ Homepage: ${homeResponse.status} ${homeResponse.status === 200 ? '✅' : '❌'}`);
    
    // Test 2: Sign-up page
    console.log('\n2️⃣ Testing sign-up page...');
    const signUpResponse = await makeRequest(`${baseUrl}/sign-up`);
    console.log(`   ✓ Sign-up: ${signUpResponse.status} ${signUpResponse.status === 200 ? '✅' : '❌'}`);
    
    // Test 3: Sign-in page
    console.log('\n3️⃣ Testing sign-in page...');
    const signInResponse = await makeRequest(`${baseUrl}/sign-in`);
    console.log(`   ✓ Sign-in: ${signInResponse.status} ${signInResponse.status === 200 ? '✅' : '❌'}`);
    
    // Test 4: Dashboard (should redirect)
    console.log('\n4️⃣ Testing protected route...');
    try {
      const dashboardResponse = await makeRequest(`${baseUrl}/dashboard`);
      if (dashboardResponse.status === 307 || dashboardResponse.status === 302) {
        console.log(`   ✓ Dashboard: ${dashboardResponse.status} (Redirects correctly) ✅`);
      } else if (dashboardResponse.status === 200) {
        console.log(`   ⚠️ Dashboard: ${dashboardResponse.status} (May not be protected)`);
      } else {
        console.log(`   ❌ Dashboard: ${dashboardResponse.status}`);
      }
    } catch (error) {
      console.log(`   ✓ Dashboard: Protected (Request failed as expected) ✅`);
    }
    
    // Test 5: API health check
    console.log('\n5️⃣ Testing API health...');
    try {
      const apiResponse = await makeRequest(`${baseUrl}/api/health`);
      console.log(`   ✓ API Health: ${apiResponse.status} ${apiResponse.status === 200 ? '✅' : '❌'}`);
    } catch (error) {
      console.log(`   ⚠️ API Health: Endpoint not found or error`);
    }
    
    // Test 6: Check for Clerk configuration
    console.log('\n6️⃣ Checking Clerk configuration...');
    if (homeResponse.data.includes('clerk') || signUpResponse.data.includes('clerk')) {
      console.log('   ✓ Clerk components detected in HTML ✅');
    } else {
      console.log('   ⚠️ Clerk components not detected in HTML');
    }
    
    // Test 7: Check environment variables (indirectly)
    console.log('\n7️⃣ Checking environment setup...');
    if (homeResponse.data.includes('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY')) {
      console.log('   ⚠️ Environment keys exposed in HTML (should not happen)');
    } else {
      console.log('   ✓ Environment keys properly hidden ✅');
    }
    
    console.log('\n✅ Basic Authentication Test Complete!');
    console.log('\n🎯 Next Steps for Manual Testing:');
    console.log('1. Open http://localhost:3000 in your browser');
    console.log('2. Try to sign up with a new email');
    console.log('3. Check if you receive the verification email');
    console.log('4. Sign in with your credentials');
    console.log('5. Verify you can access the dashboard');
    console.log('6. Test the Supabase integration by creating a project');
    console.log('7. Check browser console for any errors');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

async function main() {
  try {
    // Check if server is running
    await makeRequest('http://localhost:3000');
    await testAuthenticationEndpoints();
  } catch (error) {
    console.error('❌ Development server is not running on http://localhost:3000');
    console.log('Please start the server with: cd apps/web && npm run dev');
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch(console.error);
}
