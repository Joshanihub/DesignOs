import { test, expect, type Page } from '@playwright/test'

test.describe('Error Handling', () => {
  test('should show 404 page for invalid routes', async ({ page }: { page: Page }) => {
    await page.goto('/invalid-route')
    
    await expect(page.locator('[data-testid="404-page"]')).toBeVisible()
    await expect(page.locator('[data-testid="404-message"]')).toBeVisible()
    await expect(page.locator('[data-testid="back-to-home"]')).toBeVisible()
  })

  test('should handle network errors gracefully', async ({ page }: { page: Page }) => {
    await page.goto('/dashboard')
    
    // Simulate network offline
    await page.context().setOffline(true)
    
    // Should show offline message
    await page.reload()
    await expect(page.locator('[data-testid="offline-message"]')).toBeVisible()
    
    // Restore connection
    await page.context().setOffline(false)
  })

  test('should handle API errors', async ({ page }: { page: Page }) => {
    await page.goto('/ai-generator')
    
    // Mock API error
    await page.route('**/api/ai/generate', route => route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Internal server error' })
    }))
    
    // Try to generate design
    await page.fill('[data-testid="design-prompt"]', 'Test prompt')
    await page.click('[data-testid="generate-button"]')
    
    // Should show error message
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible()
    await expect(page.locator('[data-testid="retry-button"]')).toBeVisible()
  })

  test('should handle form validation errors', async ({ page }: { page: Page }) => {
    await page.goto('/sign-up')
    
    // Submit empty form
    await page.click('[data-testid="sign-up-button"]')
    
    await expect(page.locator('[data-testid="email-error"]')).toBeVisible()
    await expect(page.locator('[data-testid="password-error"]')).toBeVisible()
    await expect(page.locator('[data-testid="name-error"]')).toBeVisible()
  })

  test('should handle session timeout', async ({ page }: { page: Page }) => {
    // Clear cookies to simulate session timeout
    await page.context().clearCookies()
    await page.goto('/dashboard')
    
    // Should redirect to sign in
    await expect(page).toHaveURL('/sign-in')
    await expect(page.locator('[data-testid="session-timeout-message"]')).toBeVisible()
  })
})
