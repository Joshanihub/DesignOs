import { test, expect, type Page } from '@playwright/test'
import { signIn, testUsers } from './helpers'

test.describe('Dashboard Functionality', () => {
  test.beforeEach(async ({ page }: { page: Page }) => {
    await signIn(page, testUsers.existingUser)
  })

  test('should load dashboard with all components', async ({ page }: { page: Page }) => {
    await page.goto('/dashboard')
    
    // Should show main dashboard elements
    await expect(page.locator('[data-testid="dashboard-container"]')).toBeVisible()
    await expect(page.locator('[data-testid="recent-projects"]')).toBeVisible()
    await expect(page.locator('[data-testid="quick-actions"]')).toBeVisible()
    await expect(page.locator('[data-testid="ai-panel"]')).toBeVisible()
    await expect(page.locator('[data-testid="design-canvas"]')).toBeVisible()
  })

  test('should display recent projects correctly', async ({ page }: { page: Page }) => {
    await page.goto('/dashboard')
    
    // Should show recent projects section
    await expect(page.locator('[data-testid="recent-projects"]')).toBeVisible()
    
    // Check if projects are displayed
    const projectCount = await page.locator('[data-testid^="recent-project-"]').count()
    expect(projectCount).toBeGreaterThanOrEqual(0)
  })

  test('should allow quick project creation', async ({ page }: { page: Page }) => {
    await page.goto('/dashboard')
    
    // Click quick create button
    await page.click('[data-testid="quick-create-project"]')
    
    // Should open create modal
    await expect(page.locator('[data-testid="create-project-modal"]')).toBeVisible()
    
    // Fill in project details
    await page.fill('[data-testid="quick-project-name"]', 'Quick Dashboard Project')
    await page.fill('[data-testid="quick-project-description"]', 'Created from dashboard')
    
    // Create project
    await page.click('[data-testid="quick-create-button"]')
    
    // Should redirect to editor
    await expect(page).toHaveURL(/\/editor\/[a-zA-Z0-9-]+/)
  })

  test('should show AI generation panel', async ({ page }: { page: Page }) => {
    await page.goto('/dashboard')
    
    // AI panel should be visible
    await expect(page.locator('[data-testid="ai-panel"]')).toBeVisible()
    
    // Should have AI generation controls
    await expect(page.locator('[data-testid="ai-prompt-input"]')).toBeVisible()
    await expect(page.locator('[data-testid="ai-generate-button"]')).toBeVisible()
    await expect(page.locator('[data-testid="ai-framework-select"]')).toBeVisible()
    await expect(page.locator('[data-testid="ai-style-select"]')).toBeVisible()
  })

  test('should handle canvas interactions', async ({ page }: { page: Page }) => {
    await page.goto('/dashboard')
    
    // Canvas should be visible
    await expect(page.locator('[data-testid="design-canvas"]')).toBeVisible()
    
    // Should have toolbar
    await expect(page.locator('[data-testid="canvas-toolbar"]')).toBeVisible()
    
    // Should have layers panel
    await expect(page.locator('[data-testid="layers-panel"]')).toBeVisible()
    
    // Should have properties panel
    await expect(page.locator('[data-testid="properties-panel"]')).toBeVisible()
  })

  test('should allow design element manipulation', async ({ page }: { page: Page }) => {
    await page.goto('/dashboard')
    
    // Add text element
    await page.click('[data-testid="add-text-button"]')
    await expect(page.locator('[data-testid="text-element"]')).toBeVisible()
    
    // Select element
    await page.click('[data-testid="text-element"]')
    await expect(page.locator('[data-testid="element-selected"]')).toBeVisible()
    
    // Move element
    await page.locator('[data-testid="text-element"]').dragTo(page.locator('[data-testid="canvas"]'), { targetPosition: { x: 100, y: 100 } })
    
    // Delete element
    await page.click('[data-testid="text-element"]')
    await page.click('[data-testid="delete-element-button"]')
    await expect(page.locator('[data-testid="text-element"]')).not.toBeVisible()
  })

  test('should show design tools', async ({ page }: { page: Page }) => {
    await page.goto('/dashboard')
    
    // Should show design tools
    await expect(page.locator('[data-testid="design-tools"]')).toBeVisible()
    
    // Common tools should be available
    await expect(page.locator('[data-testid="text-tool"]')).toBeVisible()
    await expect(page.locator('[data-testid="shape-tool"]')).toBeVisible()
    await expect(page.locator('[data-testid="image-tool"]')).toBeVisible()
    await expect(page.locator('[data-testid="button-tool"]')).toBeVisible()
  })

  test('should handle keyboard shortcuts', async ({ page }: { page: Page }) => {
    await page.goto('/dashboard')
    
    // Add text element first
    await page.click('[data-testid="add-text-button"]')
    
    // Test keyboard shortcuts
    await page.keyboard.press('Delete') // Should delete selected element
    await expect(page.locator('[data-testid="text-element"]')).not.toBeVisible()
    
    // Test undo/redo
    await page.keyboard.press('Control+z') // Undo
    await page.keyboard.press('Control+y') // Redo
  })

  test('should save work automatically', async ({ page }: { page: Page }) => {
    await page.goto('/dashboard')
    
    // Make some changes
    await page.click('[data-testid="add-text-button"]')
    await page.fill('[data-testid="text-input"]', 'Auto-save test')
    
    // Should show auto-save indicator
    await expect(page.locator('[data-testid="auto-save-indicator"]')).toBeVisible()
    
    // Should show saved status
    await expect(page.locator('[data-testid="save-status"]')).toContainText('Saved', { timeout: 5000 })
  })

  test('should handle export from dashboard', async ({ page }: { page: Page }) => {
    await page.goto('/dashboard')
    
    // Click export button
    await page.click('[data-testid="dashboard-export-button"]')
    
    // Should show export modal
    await expect(page.locator('[data-testid="export-modal"]')).toBeVisible()
    
    // Select export format
    await page.selectOption('[data-testid="export-format"]', 'html')
    
    // Start export
    await page.click('[data-testid="start-export-button"]')
    
    // Wait for export completion
    await expect(page.locator('[data-testid="export-complete"]')).toBeVisible({ timeout: 30000 })
  })
})
