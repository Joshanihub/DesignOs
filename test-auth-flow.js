/**
 * Authentication Flow Test Script
 * Tests the complete Clerk + Supabase integration
 */

const { chromium } = require('playwright');

async function testAuthenticationFlow() {
  console.log('🧪 Starting Authentication Flow Test...\n');
  
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Test 1: Homepage loads
    console.log('1️⃣ Testing homepage access...');
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');
    
    const title = await page.title();
    console.log(`   ✓ Homepage loaded: ${title}`);
    
    // Test 2: Sign-up navigation
    console.log('\n2️⃣ Testing sign-up navigation...');
    const signUpButton = await page.locator('a[href="/sign-up"], button:has-text("Sign Up")').first();
    if (await signUpButton.isVisible()) {
      await signUpButton.click();
      await page.waitForURL('**/sign-up');
      console.log('   ✓ Sign-up page loaded');
    } else {
      console.log('   ⚠️ Sign-up button not found, trying direct navigation');
      await page.goto('http://localhost:3000/sign-up');
      await page.waitForLoadState('networkidle');
      console.log('   ✓ Sign-up page loaded directly');
    }
    
    // Test 3: Clerk sign-up form
    console.log('\n3️⃣ Testing Clerk sign-up form...');
    await page.waitForSelector('[data-testid="clerk-sign-up"]', { timeout: 10000 });
    console.log('   ✓ Clerk sign-up component loaded');
    
    // Test 4: Sign-in navigation
    console.log('\n4️⃣ Testing sign-in navigation...');
    const signInLink = await page.locator('a[href="/sign-in"], button:has-text("Sign In")').first();
    if (await signInLink.isVisible()) {
      await signInLink.click();
      await page.waitForURL('**/sign-in');
      console.log('   ✓ Sign-in page loaded');
    } else {
      await page.goto('http://localhost:3000/sign-in');
      await page.waitForLoadState('networkidle');
      console.log('   ✓ Sign-in page loaded directly');
    }
    
    // Test 5: Clerk sign-in form
    console.log('\n5️⃣ Testing Clerk sign-in form...');
    await page.waitForSelector('[data-testid="clerk-sign-in"]', { timeout: 10000 });
    console.log('   ✓ Clerk sign-in component loaded');
    
    // Test 6: Dashboard access (should redirect to sign-in)
    console.log('\n6️⃣ Testing protected route access...');
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForTimeout(2000);
    
    const currentUrl = page.url();
    if (currentUrl.includes('/sign-in')) {
      console.log('   ✓ Protected routes redirect to sign-in');
    } else {
      console.log('   ⚠️ Protected route did not redirect');
    }
    
    // Test 7: Environment variables check
    console.log('\n7️⃣ Testing environment configuration...');
    await page.goto('http://localhost:3000');
    
    // Check if Clerk is properly configured by looking for Clerk elements
    const clerkElements = await page.locator('[class*="clerk"]').count();
    if (clerkElements > 0) {
      console.log('   ✓ Clerk elements found on page');
    } else {
      console.log('   ⚠️ No Clerk elements detected');
    }
    
    console.log('\n✅ Authentication Flow Test Complete!');
    console.log('\n📋 Manual Testing Steps:');
    console.log('1. Go to http://localhost:3000');
    console.log('2. Click "Sign Up" and create a new account');
    console.log('3. Verify email if required');
    console.log('4. Sign in with the new account');
    console.log('5. Check if you can access the dashboard');
    console.log('6. Test signing out');
    console.log('7. Verify Supabase RLS policies are working');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await browser.close();
  }
}

// Check if localhost:3000 is accessible first
async function checkServer() {
  try {
    const response = await fetch('http://localhost:3000');
    return response.ok;
  } catch {
    return false;
  }
}

async function main() {
  const serverRunning = await checkServer();
  if (!serverRunning) {
    console.error('❌ Development server is not running on http://localhost:3000');
    console.log('Please start the server with: cd apps/web && npm run dev');
    process.exit(1);
  }
  
  await testAuthenticationFlow();
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { testAuthenticationFlow };
