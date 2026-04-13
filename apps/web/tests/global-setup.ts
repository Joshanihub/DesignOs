import { chromium, FullConfig } from '@playwright/test'

async function globalSetup(config: FullConfig) {
  console.log('🚀 Setting up E2E test environment...')
  
  // Setup database for testing
  const { execSync } = require('child_process')
  try {
    execSync('npm run db:test-setup', { stdio: 'inherit' })
    console.log('✅ Test database setup completed')
  } catch (error) {
    console.error('❌ Test database setup failed:', error)
  }

  // Setup test user accounts
  const browser = await chromium.launch()
  const context = await browser.newContext()
  const page = await context.newPage()

  try {
    // Create test user if not exists
    await page.goto('http://localhost:3000/api/test/setup')
    console.log('✅ Test user setup completed')
  } catch (error) {
    console.error('❌ Test user setup failed:', error)
  }

  await browser.close()
  
  console.log('✅ Global setup completed')
}

export default globalSetup
