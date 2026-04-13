import { FullConfig } from '@playwright/test'

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Cleaning up E2E test environment...')
  
  // Cleanup test database
  const { execSync } = require('child_process')
  try {
    execSync('npm run db:test-cleanup', { stdio: 'inherit' })
    console.log('✅ Test database cleanup completed')
  } catch (error) {
    console.error('❌ Test database cleanup failed:', error)
  }

  // Cleanup test files
  const fs = require('fs')
  const path = require('path')
  
  const testDirs = [
    path.join(__dirname, 'test-uploads'),
    path.join(__dirname, 'test-exports'),
    path.join(__dirname, 'test-temp')
  ]
  
  testDirs.forEach(dir => {
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true })
      console.log(`✅ Cleaned up ${dir}`)
    }
  })
  
  console.log('✅ Global teardown completed')
}

export default globalTeardown
