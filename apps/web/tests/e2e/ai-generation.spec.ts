import { test, expect, type Page } from '@playwright/test'
import { signIn, generateAIDesign, saveDesignAsProject, exportDesign, testUsers, testProjects } from './helpers'

test.describe('AI Design Generation', () => {
  test.beforeEach(async ({ page }: { page: Page }) => {
    await signIn(page, testUsers.existingUser)
  })

  test('should generate AI design from prompt', async ({ page }: { page: Page }) => {
    await generateAIDesign(page, testProjects.aiGenerated.prompt, {
      framework: testProjects.aiGenerated.framework,
      style: testProjects.aiGenerated.style
    })
    
    // Verify design was generated
    await expect(page.locator('[data-testid="design-preview"]')).toBeVisible()
    await expect(page.locator('[data-testid="generated-code"]')).toBeVisible()
    
    // Check for design metadata
    await expect(page.locator('[data-testid="design-framework"]')).toContainText('React')
    await expect(page.locator('[data-testid="design-style"]')).toContainText('Modern')
  })

  test('should save generated design as project', async ({ page }: { page: Page }) => {
    await generateAIDesign(page, testProjects.aiGenerated.prompt)
    await saveDesignAsProject(page, testProjects.basic.name)
    
    // Verify project was saved
    await expect(page.locator('[data-testid="save-success-message"]')).toBeVisible()
    
    // Navigate to projects to verify
    await page.goto('/projects')
    await expect(page.locator(`[data-testid="project-${testProjects.basic.name}"]`)).toBeVisible()
  })

  test('should export design in multiple formats', async ({ page }: { page: Page }) => {
    await generateAIDesign(page, testProjects.aiGenerated.prompt)
    
    // Test HTML export
    const htmlDownload = await exportDesign(page, 'html')
    expect(htmlDownload.suggestedFilename()).toMatch(/\.html$/)
    
    // Test React export
    const reactDownload = await exportDesign(page, 'react')
    expect(reactDownload.suggestedFilename()).toMatch(/\.tsx$/)
    
    // Test CSS export
    const cssDownload = await exportDesign(page, 'css')
    expect(cssDownload.suggestedFilename()).toMatch(/\.css$/)
  })

  test('should handle generation errors gracefully', async ({ page }: { page: Page }) => {
    await page.goto('/ai-generator')
    
    // Try to generate with empty prompt
    await page.click('[data-testid="generate-button"]')
    
    // Should show validation error
    await expect(page.locator('[data-testid="prompt-error"]')).toBeVisible()
  })

  test('should allow design customization', async ({ page }: { page: Page }) => {
    await generateAIDesign(page, testProjects.aiGenerated.prompt)
    
    // Change color scheme
    await page.click('[data-testid="customize-button"]')
    await page.selectOption('[data-testid="color-scheme-select"]', 'dark')
    await page.click('[data-testid="apply-customization"]')
    
    // Verify changes were applied
    await expect(page.locator('[data-testid="design-preview"]')).toBeVisible()
    await expect(page.locator('[data-testid="customization-applied"]')).toBeVisible()
  })

  test('should shuffle design variations', async ({ page }: { page: Page }) => {
    await generateAIDesign(page, testProjects.aiGenerated.prompt)
    
    // Get initial design
    const initialDesign = await page.locator('[data-testid="generated-code"]').textContent()
    
    // Shuffle design
    await page.click('[data-testid="shuffle-button"]')
    
    // Wait for new design
    await expect(page.locator('[data-testid="generation-complete"]')).toBeVisible({ timeout: 30000 })
    
    // Verify design changed
    const shuffledDesign = await page.locator('[data-testid="generated-code"]').textContent()
    expect(shuffledDesign).not.toBe(initialDesign)
  })

  test('should copy design code to clipboard', async ({ page }: { page: Page }) => {
    await generateAIDesign(page, testProjects.aiGenerated.prompt)
    
    // Copy code
    await page.click('[data-testid="copy-code-button"]')
    
    // Verify success message
    await expect(page.locator('[data-testid="copy-success-message"]')).toBeVisible()
  })

  test('should show generation progress', async ({ page }: { page: Page }) => {
    await page.goto('/ai-generator')
    await page.fill('[data-testid="design-prompt"]', testProjects.aiGenerated.prompt)
    await page.click('[data-testid="generate-button"]')
    
    // Should show progress indicator
    await expect(page.locator('[data-testid="generation-progress"]')).toBeVisible()
    await expect(page.locator('[data-testid="progress-percentage"]')).toBeVisible()
    
    // Should complete successfully
    await expect(page.locator('[data-testid="generation-complete"]')).toBeVisible({ timeout: 30000 })
  })
})
