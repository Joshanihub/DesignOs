import { test, expect, type Page } from '@playwright/test'

test.describe('Performance and Accessibility', () => {
  test('should load pages within performance budget', async ({ page }: { page: Page }) => {
    const startTime = Date.now()
    await page.goto('/')
    const loadTime = Date.now() - startTime
    
    // Should load within 3 seconds
    expect(loadTime).toBeLessThan(3000)
  })

  test('should have proper accessibility attributes', async ({ page }: { page: Page }) => {
    await page.goto('/')
    
    // Check for proper ARIA labels
    const ariaElementsCount = await page.locator('[aria-label]').count()
    expect(ariaElementsCount).toBeGreaterThan(0)
    
    // Check for proper heading hierarchy
    await expect(page.locator('h1')).toHaveCount(1)
    
    // Check for skip navigation
    await expect(page.locator('[data-testid="skip-link"]')).toBeVisible()
  })

  test('should be keyboard navigable', async ({ page }: { page: Page }) => {
    await page.goto('/')
    
    // Tab through navigation
    await page.keyboard.press('Tab')
    await expect(page.locator(':focus')).toBeVisible()
    
    // Test Enter key on focused element
    await page.keyboard.press('Enter')
  })

  test('should handle responsive design', async ({ page }: { page: Page }) => {
    // Test mobile
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')
    await expect(page.locator('[data-testid="mobile-layout"]')).toBeVisible()
    
    // Test tablet
    await page.setViewportSize({ width: 768, height: 1024 })
    await expect(page.locator('[data-testid="tablet-layout"]')).toBeVisible()
    
    // Test desktop
    await page.setViewportSize({ width: 1920, height: 1080 })
    await expect(page.locator('[data-testid="desktop-layout"]')).toBeVisible()
  })
})
