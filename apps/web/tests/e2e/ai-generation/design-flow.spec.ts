import { test, expect } from '@playwright/test'

test.describe('AI Generation Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Sign in as test user
    await page.goto('/sign-in')
    await page.fill('[data-testid=email-input]', 'testuser@example.com')
    await page.fill('[data-testid=password-input]', 'TestPassword123!')
    await page.click('[data-testid=sign-in-button]')
    await expect(page).toHaveURL('/dashboard')
  })

  test('can generate design from text prompt', async ({ page }) => {
    await page.goto('/ai-generator')

    // Fill in design prompt
    await page.fill('[data-testid=prompt-input]', 'Create a modern landing page for a fintech startup')

    // Select design style
    await page.click('[data-testid=style-selector]')
    await page.click('[data-testid=style-modern]')

    // Select framework
    await page.click('[data-testid=framework-selector]')
    await page.click('[data-testid=framework-react]')

    // Generate design
    await page.click('[data-testid=generate-button]')

    // Should show loading state
    await expect(page.locator('[data-testid=generating-indicator]')).toBeVisible()

    // Wait for generation to complete
    await expect(page.locator('[data-testid=design-preview]')).toBeVisible({ timeout: 30000 })

    // Check that design elements are present
    await expect(page.locator('[data-testid=design-canvas]')).toBeVisible()
    await expect(page.locator('[data-testid=design-elements]')).toBeVisible()
  })

  test('can shuffle design variations', async ({ page }) => {
    await page.goto('/ai-generator')

    // Generate initial design
    await page.fill('[data-testid=prompt-input]', 'Create a portfolio website')
    await page.click('[data-testid=generate-button]')
    await expect(page.locator('[data-testid=design-preview]')).toBeVisible({ timeout: 30000 })

    // Capture initial design state
    const initialDesign = await page.locator('[data-testid=design-canvas]').innerHTML()

    // Click shuffle button
    await page.click('[data-testid=shuffle-button]')

    // Wait for shuffle to complete
    await expect(page.locator('[data-testid=shuffling-indicator]')).toBeVisible()
    await expect(page.locator('[data-testid=shuffling-indicator]')).not.toBeVisible()

    // Check that design has changed
    const shuffledDesign = await page.locator('[data-testid=design-canvas]').innerHTML()
    expect(shuffledDesign).not.toBe(initialDesign)
  })

  test('can export design in multiple formats', async ({ page }) => {
    await page.goto('/ai-generator')

    // Generate design
    await page.fill('[data-testid=prompt-input]', 'Create a simple blog layout')
    await page.click('[data-testid=generate-button]')
    await expect(page.locator('[data-testid=design-preview]')).toBeVisible({ timeout: 30000 })

    // Test HTML export
    await page.click('[data-testid=export-menu]')
    await page.click('[data-testid=export-html]')
    
    // Should trigger download
    const downloadPromise = page.waitForEvent('download')
    await page.click('[data-testid=confirm-export]')
    const download = await downloadPromise
    expect(download.suggestedFilename()).toMatch(/\.html$/)

    // Test React export
    await page.click('[data-testid=export-menu]')
    await page.click('[data-testid=export-react]')
    
    // Should trigger download
    const reactDownloadPromise = page.waitForEvent('download')
    await page.click('[data-testid=confirm-export]')
    const reactDownload = await reactDownloadPromise
    expect(reactDownload.suggestedFilename()).toMatch(/\.zip$/)
  })

  test('can save design to gallery', async ({ page }) => {
    await page.goto('/ai-generator')

    // Generate design
    await page.fill('[data-testid=prompt-input]', 'Create an e-commerce product page')
    await page.click('[data-testid=generate-button]')
    await expect(page.locator('[data-testid=design-preview]')).toBeVisible({ timeout: 30000 })

    // Click save button
    await page.click('[data-testid=save-button]')

    // Fill in design details
    await page.fill('[data-testid=design-name]', 'E-commerce Product Page')
    await page.fill('[data-testid=design-description]', 'Modern product page with clean layout')
    
    // Save to gallery
    await page.click('[data-testid=confirm-save]')

    // Should show success message
    await expect(page.locator('[data-testid=save-success]')).toBeVisible()

    // Navigate to gallery to verify
    await page.goto('/projects')
    await expect(page.locator('[data-testid=design-card]')).toContainText('E-commerce Product Page')
  })

  test('handles generation errors gracefully', async ({ page }) => {
    await page.goto('/ai-generator')

    // Fill with problematic prompt
    await page.fill('[data-testid=prompt-input]', '')
    
    // Try to generate
    await page.click('[data-testid=generate-button]')

    // Should show validation error
    await expect(page.locator('[data-testid=prompt-error]')).toBeVisible()
    await expect(page.locator('[data-testid=generate-button]')).toBeDisabled()
  })

  test('can use quick prompts', async ({ page }) => {
    await page.goto('/ai-generator')

    // Click on a quick prompt
    await page.click('[data-testid=quick-prompt-landing-page]')

    // Should populate prompt input
    const promptValue = await page.inputValue('[data-testid=prompt-input]')
    expect(promptValue).toContain('landing page')

    // Generate design
    await page.click('[data-testid=generate-button]')
    await expect(page.locator('[data-testid=design-preview]')).toBeVisible({ timeout: 30000 })
  })

  test('can adjust generation parameters', async ({ page }) => {
    await page.goto('/ai-generator')

    // Open advanced settings
    await page.click('[data-testid=advanced-settings]')

    // Adjust creativity level
    await page.fill('[data-testid=creativity-slider]', '0.8')

    // Select color scheme
    await page.click('[data-testid=color-scheme-selector]')
    await page.click('[data-testid=color-scheme-dark]')

    // Generate design
    await page.fill('[data-testid=prompt-input]', 'Create a tech blog')
    await page.click('[data-testid=generate-button]')
    await expect(page.locator('[data-testid=design-preview]')).toBeVisible({ timeout: 30000 })

    // Verify settings were applied (would need to check actual design output)
    await expect(page.locator('[data-testid=design-canvas]')).toBeVisible()
  })
})

test.describe('Design History and Persistence', () => {
  test('maintains design state across page refresh', async ({ page }) => {
    await page.goto('/sign-in')
    await page.fill('[data-testid=email-input]', 'testuser@example.com')
    await page.fill('[data-testid=password-input]', 'TestPassword123!')
    await page.click('[data-testid=sign-in-button]')
    await expect(page).toHaveURL('/dashboard')

    await page.goto('/ai-generator')
    
    // Generate design
    await page.fill('[data-testid=prompt-input]', 'Create a restaurant website')
    await page.click('[data-testid=generate-button]')
    await expect(page.locator('[data-testid=design-preview]')).toBeVisible({ timeout: 30000 })

    // Refresh page
    await page.reload()

    // Design should still be there
    await expect(page.locator('[data-testid=design-preview]')).toBeVisible()
    await expect(page.locator('[data-testid=design-canvas]')).toBeVisible()
  })

  test('can load previous designs from gallery', async ({ page }) => {
    // First create and save a design
    await page.goto('/sign-in')
    await page.fill('[data-testid=email-input]', 'testuser@example.com')
    await page.fill('[data-testid=password-input]', 'TestPassword123!')
    await page.click('[data-testid=sign-in-button]')
    await expect(page).toHaveURL('/dashboard')

    await page.goto('/ai-generator')
    await page.fill('[data-testid=prompt-input]', 'Create a portfolio site')
    await page.click('[data-testid=generate-button]')
    await expect(page.locator('[data-testid=design-preview]')).toBeVisible({ timeout: 30000 })
    
    await page.click('[data-testid=save-button]')
    await page.fill('[data-testid=design-name]', 'Portfolio Site')
    await page.click('[data-testid=confirm-save]')

    // Go to gallery and load the design
    await page.goto('/projects')
    await page.click('[data-testid=design-card]')
    
    // Should load in editor
    await expect(page).toHaveURL('/editor/*')
    await expect(page.locator('[data-testid=design-canvas]')).toBeVisible()
  })
})
