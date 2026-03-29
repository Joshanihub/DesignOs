import { test, expect, type Page } from '@playwright/test'
import { signIn, publishProject, subscribeToPlan, cancelSubscription, signOut, testUsers } from './helpers'

test.describe('Project Management & Publishing', () => {
  test.beforeEach(async ({ page }: { page: Page }) => {
    await signIn(page, testUsers.existingUser)
  })

  test('should create new project', async ({ page }: { page: Page }) => {
    await page.goto('/projects')
    
    // Create new project
    await page.click('[data-testid="new-project-button"]')
    await page.fill('[data-testid="project-name-input"]', 'E2E Test Project')
    await page.fill('[data-testid="project-description-input"]', 'Created during E2E testing')
    await page.selectOption('[data-testid="project-type-select"]', 'landing-page')
    
    await page.click('[data-testid="create-project-button"]')
    
    // Should redirect to editor
    await expect(page).toHaveURL(/\/editor\/[a-zA-Z0-9-]+/)
    
    // Verify project was created
    await expect(page.locator('[data-testid="project-title"]')).toContainText('E2E Test Project')
  })

  test('should edit existing project', async ({ page }: { page: Page }) => {
    await page.goto('/projects')
    
    // Click on existing project
    await page.click('[data-testid="project-0"]')
    
    // Should go to editor
    await expect(page).toHaveURL(/\/editor\/[a-zA-Z0-9-]+/)
    
    // Make some edits
    await page.click('[data-testid="text-element"]')
    await page.fill('[data-testid="text-input"]', 'Updated text content')
    
    // Save changes
    await page.click('[data-testid="save-button"]')
    
    // Verify save success
    await expect(page.locator('[data-testid="save-success"]')).toBeVisible()
  })

  test('should delete project', async ({ page }: { page: Page }) => {
    await page.goto('/projects')
    
    // Get project count before deletion
    const projectCount = await page.locator('[data-testid^="project-"]').count()
    
    // Delete first project
    await page.hover('[data-testid="project-0"]')
    await page.click('[data-testid="delete-project-0"]')
    await page.click('[data-testid="confirm-delete"]')
    
    // Verify project was deleted
    await expect(page.locator('[data-testid^="project-"]')).toHaveCount(projectCount - 1)
  })

  test('should publish project publicly', async ({ page }: { page: Page }) => {
    // First create a project
    await page.goto('/projects')
    await page.click('[data-testid="new-project-button"]')
    await page.fill('[data-testid="project-name-input"]', 'Publish Test Project')
    await page.click('[data-testid="create-project-button"]')
    
    // Get project slug from URL
    const url = page.url()
    const projectSlug = url.split('/').pop() || ''
    
    // Publish the project
    await publishProject(page, projectSlug)
    
    // Verify project is publicly accessible
    await page.goto(`/p/${projectSlug}`)
    await expect(page.locator('[data-testid="public-project"]')).toBeVisible()
    await expect(page.locator('[data-testid="project-title"]')).toContainText('Publish Test Project')
  })

  test('should duplicate project', async ({ page }: { page: Page }) => {
    await page.goto('/projects')
    
    // Duplicate first project
    await page.hover('[data-testid="project-0"]')
    await page.click('[data-testid="duplicate-project-0"]')
    
    // Verify duplication
    await expect(page.locator('[data-testid="duplicate-success"]')).toBeVisible()
    
    // Check for duplicated project
    await page.reload()
    const projects = await page.locator('[data-testid^="project-"]').count()
    expect(projects).toBeGreaterThan(0)
  })

  test('should search and filter projects', async ({ page }: { page: Page }) => {
    await page.goto('/projects')
    
    // Search for project
    await page.fill('[data-testid="search-input"]', 'Test')
    await page.press('[data-testid="search-input"]', 'Enter')
    
    // Should filter results
    const projectCount = await page.locator('[data-testid^="project-"]').count()
    expect(projectCount).toBeGreaterThan(0)
    
    // Filter by type
    await page.selectOption('[data-testid="filter-type"]', 'landing-page')
    
    // Should apply filter
    const filteredCount = await page.locator('[data-testid^="project-"]').count()
    expect(filteredCount).toBeGreaterThan(0)
  })

  test('should export project', async ({ page }: { page: Page }) => {
    await page.goto('/projects')
    
    // Export first project
    await page.hover('[data-testid="project-0"]')
    await page.click('[data-testid="export-project-0"]')
    
    // Select export format
    await page.selectOption('[data-testid="export-format"]', 'html')
    await page.click('[data-testid="start-export"]')
    
    // Wait for export completion
    await expect(page.locator('[data-testid="export-complete"]')).toBeVisible({ timeout: 30000 })
    
    // Download file
    const downloadPromise = page.waitForEvent('download')
    await page.click('[data-testid="download-export"]')
    const download = await downloadPromise
    
    expect(download.suggestedFilename()).toMatch(/\.html$/)
  })
})

test.describe('Subscription Management', () => {
  test.beforeEach(async ({ page }: { page: Page }) => {
    await signIn(page, testUsers.existingUser)
  })

  test('should upgrade to pro plan', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    
    // Should show current plan
    await expect(page.locator('[data-testid="current-plan"]')).toContainText('Free')
    
    // Upgrade to pro
    await subscribeToPlan(page, 'pro')
    
    // Verify upgrade
    await expect(page.locator('[data-testid="current-plan"]')).toContainText('Pro')
    await expect(page.locator('[data-testid="subscription-success"]')).toBeVisible()
  })

  test('should cancel subscription', async ({ page }: { page: Page }) => {
    // First upgrade to pro
    await subscribeToPlan(page, 'pro')
    
    // Then cancel
    await cancelSubscription(page)
    
    // Verify cancellation
    await expect(page.locator('[data-testid="cancellation-success"]')).toBeVisible()
    await expect(page.locator('[data-testid="subscription-status"]')).toContainText('Cancelled')
  })

  test('should show billing history', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    
    // Click billing history
    await page.click('[data-testid="billing-history-tab"]')
    
    // Should show billing history (may be empty for test user)
    await expect(page.locator('[data-testid="billing-history"]')).toBeVisible()
  })

  test('should update payment method', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    
    // Update payment method
    await page.click('[data-testid="update-payment-method"]')
    
    // Fill in new card details
    await page.fill('[data-testid="card-number-input"]', '4242424242424242')
    await page.fill('[data-testid="card-expiry-input"]', '12/25')
    await page.fill('[data-testid="card-cvc-input"]', '123')
    
    await page.click('[data-testid="save-payment-method"]')
    
    // Verify update
    await expect(page.locator('[data-testid="payment-method-updated"]')).toBeVisible()
  })
})

test.describe('User Settings', () => {
  test.beforeEach(async ({ page }: { page: Page }) => {
    await signIn(page, testUsers.existingUser)
  })

  test('should update profile information', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    
    // Update profile
    await page.fill('[data-testid="first-name-input"]', 'Updated')
    await page.fill('[data-testid="last-name-input"]', 'Name')
    await page.fill('[data-testid="bio-textarea"]', 'Updated bio for E2E testing')
    
    await page.click('[data-testid="save-profile-button"]')
    
    // Verify update
    await expect(page.locator('[data-testid="profile-saved"]')).toBeVisible()
  })

  test('should change password', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    
    // Go to security tab
    await page.click('[data-testid="security-tab"]')
    
    // Change password
    await page.fill('[data-testid="current-password-input"]', testUsers.existingUser.password)
    await page.fill('[data-testid="new-password-input"]', 'NewPassword123!')
    await page.fill('[data-testid="confirm-password-input"]', 'NewPassword123!')
    
    await page.click('[data-testid="change-password-button"]')
    
    // Verify change
    await expect(page.locator('[data-testid="password-changed"]')).toBeVisible()
  })

  test('should manage notification preferences', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    
    // Go to notifications tab
    await page.click('[data-testid="notifications-tab"]')
    
    // Update preferences
    await page.uncheck('[data-testid="email-notifications"]')
    await page.check('[data-testid="push-notifications"]')
    
    await page.click('[data-testid="save-notifications-button"]')
    
    // Verify update
    await expect(page.locator('[data-testid="notifications-saved"]')).toBeVisible()
  })

  test('should delete account', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    
    // Go to danger zone
    await page.click('[data-testid="danger-zone-tab"]')
    
    // Delete account
    await page.click('[data-testid="delete-account-button"]')
    await page.fill('[data-testid="delete-confirmation-input"]', 'DELETE')
    await page.click('[data-testid="confirm-delete-account"]')
    
    // Should redirect to home
    await expect(page).toHaveURL('/')
    
    // Verify sign out
    await expect(page.locator('[data-testid="user-menu-button"]')).not.toBeVisible()
  })
})
