import { test, expect, type Page } from '@playwright/test'
import { signUp, completeOnboarding, testUsers } from './helpers'

test.describe('Onboarding Flow', () => {
  test.beforeEach(async ({ page }: { page: Page }) => {
    // Clear any existing session
    await page.context().clearCookies()
  })

  test('should complete full onboarding flow', async ({ page }: { page: Page }) => {
    // Generate unique email for new user
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    // Sign up new user
    await signUp(page, userData)
    
    // Should be redirected to onboarding
    await expect(page).toHaveURL('/onboarding')
    
    // Complete onboarding steps
    await completeOnboarding(page)
    
    // Should end up on dashboard
    await expect(page).toHaveURL('/dashboard')
    
    // Should show completion message
    await expect(page.locator('[data-testid="onboarding-complete"]')).toBeVisible()
  })

  test('should show welcome step', async ({ page }: { page: Page }) => {
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    
    // Should show welcome step
    await expect(page.locator('[data-testid="onboarding-welcome"]')).toBeVisible()
    await expect(page.locator('[data-testid="welcome-title"]')).toBeVisible()
    await expect(page.locator('[data-testid="welcome-description"]')).toBeVisible()
    await expect(page.locator('[data-testid="get-started-button"]')).toBeVisible()
  })

  test('should handle profile setup step', async ({ page }: { page: Page }) => {
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    await page.click('[data-testid="get-started-button"]')
    
    // Should show profile setup step
    await expect(page.locator('[data-testid="profile-setup"]')).toBeVisible()
    await expect(page.locator('[data-testid="profile-form"]')).toBeVisible()
    
    // Fill in additional profile information
    await page.fill('[data-testid="company-input"]', 'E2E Test Company')
    await page.fill('[data-testid="role-input"]', 'Designer')
    await page.fill('[data-testid="experience-input"]', '5+ years')
    await page.selectOption('[data-testid="primary-use-select"]', 'design')
    
    // Continue to next step
    await page.click('[data-testid="continue-profile-button"]')
  })

  test('should handle preferences step', async ({ page }: { page: Page }) => {
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    
    // Navigate through first steps
    await page.click('[data-testid="get-started-button"]')
    await page.click('[data-testid="continue-profile-button"]')
    
    // Should show preferences step
    await expect(page.locator('[data-testid="preferences-setup"]')).toBeVisible()
    await expect(page.locator('[data-testid="theme-select"]')).toBeVisible()
    await expect(page.locator('[data-testid="language-select"]')).toBeVisible()
    await expect(page.locator('[data-testid="notifications-toggle"]')).toBeVisible()
    
    // Set preferences
    await page.selectOption('[data-testid="theme-select"]', 'dark')
    await page.selectOption('[data-testid="language-select"]', 'en')
    await page.check('[data-testid="email-notifications"]')
    await page.check('[data-testid="product-updates"]')
    
    // Continue to next step
    await page.click('[data-testid="continue-preferences-button"]')
  })

  test('should handle tutorial step', async ({ page }: { page: Page }) => {
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    
    // Navigate through first steps
    await page.click('[data-testid="get-started-button"]')
    await page.click('[data-testid="continue-profile-button"]')
    await page.click('[data-testid="continue-preferences-button"]')
    
    // Should show tutorial step
    await expect(page.locator('[data-testid="tutorial-setup"]')).toBeVisible()
    await expect(page.locator('[data-testid="tutorial-video"]')).toBeVisible()
    await expect(page.locator('[data-testid="tutorial-steps"]')).toBeVisible()
    
    // Should have tutorial navigation
    await expect(page.locator('[data-testid="tutorial-next"]')).toBeVisible()
    await expect(page.locator('[data-testid="tutorial-skip"]')).toBeVisible()
    
    // Go through tutorial steps
    await page.click('[data-testid="tutorial-next"]')
    await expect(page.locator('[data-testid="tutorial-step-2"]')).toBeVisible()
    
    await page.click('[data-testid="tutorial-next"]')
    await expect(page.locator('[data-testid="tutorial-step-3"]')).toBeVisible()
  })

  test('should handle first project step', async ({ page }: { page: Page }) => {
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    
    // Navigate through first steps
    await page.click('[data-testid="get-started-button"]')
    await page.click('[data-testid="continue-profile-button"]')
    await page.click('[data-testid="continue-preferences-button"]')
    await page.click('[data-testid="tutorial-next"]')
    await page.click('[data-testid="tutorial-next"]')
    await page.click('[data-testid="tutorial-next"]')
    
    // Should show first project step
    await expect(page.locator('[data-testid="first-project-setup"]')).toBeVisible()
    await expect(page.locator('[data-testid="project-templates"]')).toBeVisible()
    
    // Should show template options
    await expect(page.locator('[data-testid="template-landing-page"]')).toBeVisible()
    await expect(page.locator('[data-testid="template-dashboard"]')).toBeVisible()
    await expect(page.locator('[data-testid="template-portfolio"]')).toBeVisible()
    await expect(page.locator('[data-testid="template-blank"]')).toBeVisible()
    
    // Select a template
    await page.click('[data-testid="template-landing-page"]')
    await page.click('[data-testid="continue-project-button"]')
  })

  test('should allow skipping onboarding', async ({ page }: { page: Page }) => {
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    
    // Skip onboarding
    await page.click('[data-testid="skip-onboarding"]')
    
    // Should show confirmation modal
    await expect(page.locator('[data-testid="skip-confirmation-modal"]')).toBeVisible()
    await expect(page.locator('[data-testid="confirm-skip-button"]')).toBeVisible()
    
    // Confirm skip
    await page.click('[data-testid="confirm-skip-button"]')
    
    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard')
  })

  test('should save onboarding progress', async ({ page }: { page: Page }) => {
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    
    // Complete first step
    await page.click('[data-testid="get-started-button"]')
    
    // Reload page
    await page.reload()
    
    // Should return to current step (profile setup)
    await expect(page.locator('[data-testid="profile-setup"]')).toBeVisible()
  })

  test('should show progress indicator', async ({ page }: { page: Page }) => {
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    
    // Should show progress indicator
    await expect(page.locator('[data-testid="onboarding-progress"]')).toBeVisible()
    await expect(page.locator('[data-testid="progress-step-1"]')).toBeVisible()
    await expect(page.locator('[data-testid="progress-step-2"]')).toBeVisible()
    await expect(page.locator('[data-testid="progress-step-3"]')).toBeVisible()
    await expect(page.locator('[data-testid="progress-step-4"]')).toBeVisible()
    
    // Current step should be highlighted
    await expect(page.locator('[data-testid="progress-step-1"]')).toHaveClass(/active/)
  })

  test('should handle navigation between steps', async ({ page }: { page: Page }) => {
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    
    // Go to second step
    await page.click('[data-testid="get-started-button"]')
    
    // Should show back button
    await expect(page.locator('[data-testid="back-button"]')).toBeVisible()
    
    // Go back to previous step
    await page.click('[data-testid="back-button"]')
    
    // Should return to welcome step
    await expect(page.locator('[data-testid="onboarding-welcome"]')).toBeVisible()
  })

  test('should show keyboard shortcuts', async ({ page }: { page: Page }) => {
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    
    // Should show keyboard shortcuts hint
    await expect(page.locator('[data-testid="keyboard-shortcuts"]')).toBeVisible()
    await expect(page.locator('[data-testid="shortcut-next"]')).toContainText('Enter')
    await expect(page.locator('[data-testid="shortcut-back"]')).toContainText('Esc')
    await expect(page.locator('[data-testid="shortcut-skip"]')).toContainText('Ctrl+S')
    
    // Test keyboard navigation
    await page.keyboard.press('Enter')
    await expect(page.locator('[data-testid="profile-setup"]')).toBeVisible()
  })

  test('should handle mobile onboarding', async ({ page }: { page: Page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    
    // Should show mobile-optimized onboarding
    await expect(page.locator('[data-testid="mobile-onboarding"]')).toBeVisible()
    await expect(page.locator('[data-testid="mobile-step-indicator"]')).toBeVisible()
    
    // Should have mobile navigation
    await expect(page.locator('[data-testid="mobile-next-button"]')).toBeVisible()
    await expect(page.locator('[data-testid="mobile-back-button"]')).toBeVisible()
  })
})
