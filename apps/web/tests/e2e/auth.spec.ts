import { test, expect, type Page } from '@playwright/test'
import { signUp, signIn, completeOnboarding, testUsers } from './helpers'

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }: { page: Page }) => {
    // Clear any existing session
    await page.context().clearCookies()
  })

  test('should allow user to sign up', async ({ page }: { page: Page }) => {
    // Generate unique email for each test
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    
    // Should be redirected to onboarding or dashboard
    await expect(page).toHaveURL(/\/(dashboard|onboarding)/)
    
    // Check if user is signed in (user menu should be visible)
    await expect(page.locator('[data-testid="user-menu-button"]')).toBeVisible()
  })

  test('should allow existing user to sign in', async ({ page }: { page: Page }) => {
    await signIn(page, testUsers.existingUser)
    
    // Should be redirected to dashboard or onboarding
    await expect(page).toHaveURL(/\/(dashboard|onboarding)/)
    
    // Check if user is signed in
    await expect(page.locator('[data-testid="user-menu-button"]')).toBeVisible()
  })

  test('should complete onboarding for new users', async ({ page }: { page: Page }) => {
    const uniqueEmail = `test-user-${Date.now()}@designos.app`
    const userData = { ...testUsers.newUser, email: uniqueEmail }

    await signUp(page, userData)
    
    // Complete onboarding if present
    await completeOnboarding(page)
    
    // Should end up on dashboard
    await expect(page).toHaveURL('/dashboard')
  })

  test('should show validation errors for invalid inputs', async ({ page }: { page: Page }) => {
    await page.goto('/sign-up')
    
    // Try to submit empty form
    await page.click('[data-testid="sign-up-button"]')
    
    // Should show validation errors
    await expect(page.locator('[data-testid="email-error"]')).toBeVisible()
    await expect(page.locator('[data-testid="password-error"]')).toBeVisible()
  })

  test('should handle sign out correctly', async ({ page }: { page: Page }) => {
    await signIn(page, testUsers.existingUser)
    
    // Sign out
    await page.click('[data-testid="user-menu-button"]')
    await page.click('[data-testid="sign-out-button"]')
    
    // Should redirect to home
    await expect(page).toHaveURL('/')
    
    // User menu should not be visible
    await expect(page.locator('[data-testid="user-menu-button"]')).not.toBeVisible()
  })

  test('should protect protected routes', async ({ page }: { page: Page }) => {
    // Try to access dashboard without authentication
    await page.goto('/dashboard')
    
    // Should redirect to sign in
    await expect(page).toHaveURL('/sign-in')
    
    // Try to access settings
    await page.goto('/settings')
    
    // Should redirect to sign in
    await expect(page).toHaveURL('/sign-in')
  })

  test('should handle password reset flow', async ({ page }: { page: Page }) => {
    await page.goto('/sign-in')
    
    // Click forgot password
    await page.click('[data-testid="forgot-password-link"]')
    
    // Should go to password reset page
    await expect(page).toHaveURL('/forgot-password')
    
    // Fill email
    await page.fill('[data-testid="email-input"]', testUsers.existingUser.email)
    
    // Submit reset request
    await page.click('[data-testid="reset-password-button"]')
    
    // Should show success message
    await expect(page.locator('[data-testid="reset-success-message"]')).toBeVisible()
  })
})
