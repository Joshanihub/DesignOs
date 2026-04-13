import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear cookies and local storage before each test
    await page.context().clearCookies()
    await page.evaluate(() => localStorage.clear())
  })

  test('user can sign up successfully', async ({ page }) => {
    await page.goto('/sign-up')

    // Fill out sign-up form
    await page.fill('[data-testid=email-input]', 'testuser@example.com')
    await page.fill('[data-testid=password-input]', 'TestPassword123!')
    await page.fill('[data-testid=confirm-password-input]', 'TestPassword123!')
    await page.fill('[data-testid=first-name-input]', 'Test')
    await page.fill('[data-testid=last-name-input]', 'User')

    // Accept terms
    await page.check('[data-testid=terms-checkbox]')

    // Submit form
    await page.click('[data-testid=sign-up-button]')

    // Should redirect to onboarding or dashboard
    await expect(page).toHaveURL(/\/onboarding|\/dashboard/)
    
    // Check for success message
    await expect(page.locator('[data-testid=success-message]')).toBeVisible()
  })

  test('user can sign in with valid credentials', async ({ page }) => {
    await page.goto('/sign-in')

    // Fill out sign-in form
    await page.fill('[data-testid=email-input]', 'testuser@example.com')
    await page.fill('[data-testid=password-input]', 'TestPassword123!')

    // Submit form
    await page.click('[data-testid=sign-in-button]')

    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard')
    
    // Check for user menu
    await expect(page.locator('[data-testid=user-menu]')).toBeVisible()
  })

  test('user cannot sign in with invalid credentials', async ({ page }) => {
    await page.goto('/sign-in')

    // Fill out sign-in form with invalid credentials
    await page.fill('[data-testid=email-input]', 'invalid@example.com')
    await page.fill('[data-testid=password-input]', 'WrongPassword123!')

    // Submit form
    await page.click('[data-testid=sign-in-button]')

    // Should stay on sign-in page
    await expect(page).toHaveURL('/sign-in')
    
    // Check for error message
    await expect(page.locator('[data-testid=error-message]')).toBeVisible()
  })

  test('user can sign out', async ({ page }) => {
    // First sign in
    await page.goto('/sign-in')
    await page.fill('[data-testid=email-input]', 'testuser@example.com')
    await page.fill('[data-testid=password-input]', 'TestPassword123!')
    await page.click('[data-testid=sign-in-button]')
    
    // Wait for redirect to dashboard
    await expect(page).toHaveURL('/dashboard')

    // Sign out
    await page.click('[data-testid=user-menu]')
    await page.click('[data-testid=sign-out-button]')

    // Should redirect to home page
    await expect(page).toHaveURL('/')
    
    // Check that user menu is not visible
    await expect(page.locator('[data-testid=user-menu]')).not.toBeVisible()
  })

  test('password validation works correctly', async ({ page }) => {
    await page.goto('/sign-up')

    // Try to submit with weak password
    await page.fill('[data-testid=email-input]', 'testuser@example.com')
    await page.fill('[data-testid=password-input]', 'weak')
    await page.fill('[data-testid=confirm-password-input]', 'weak')
    await page.fill('[data-testid=first-name-input]', 'Test')
    await page.fill('[data-testid=last-name-input]', 'User')
    await page.check('[data-testid=terms-checkbox]')

    // Submit form
    await page.click('[data-testid=sign-up-button]')

    // Should show password validation error
    await expect(page.locator('[data-testid=password-error]')).toBeVisible()
    
    // Should not redirect
    await expect(page).toHaveURL('/sign-up')
  })

  test('social authentication works', async ({ page }) => {
    await page.goto('/sign-in')

    // Click Google sign-in button
    await page.click('[data-testid=google-sign-in]')

    // Note: In a real test environment, you would mock the OAuth flow
    // For now, we'll just check that the correct URL is opened
    await expect(page).toHaveURL(/accounts\.google\.com/)
  })
})

test.describe('Password Reset', () => {
  test('user can request password reset', async ({ page }) => {
    await page.goto('/sign-in')
    
    // Click forgot password link
    await page.click('[data-testid=forgot-password-link]')
    
    // Should navigate to reset password page
    await expect(page).toHaveURL('/reset-password')
    
    // Fill email
    await page.fill('[data-testid=email-input]', 'testuser@example.com')
    
    // Submit reset request
    await page.click('[data-testid=reset-button]')
    
    // Should show success message
    await expect(page.locator('[data-testid=reset-success]')).toBeVisible()
  })
})
