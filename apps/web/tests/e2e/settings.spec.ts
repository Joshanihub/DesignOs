import { test, expect, type Page } from '@playwright/test'
import { signIn, testUsers } from './helpers'

test.describe('Settings Pages', () => {
  test.beforeEach(async ({ page }: { page: Page }) => {
    await signIn(page, testUsers.existingUser)
  })

  test('should load settings page correctly', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    
    // Should show settings container
    await expect(page.locator('[data-testid="settings-container"]')).toBeVisible()
    
    // Should show navigation tabs
    await expect(page.locator('[data-testid="settings-tabs"]')).toBeVisible()
    await expect(page.locator('[data-testid="profile-tab"]')).toBeVisible()
    await expect(page.locator('[data-testid="security-tab"]')).toBeVisible()
    await expect(page.locator('[data-testid="notifications-tab"]')).toBeVisible()
    await expect(page.locator('[data-testid="billing-tab"]')).toBeVisible()
  })

  test('should update profile information', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    
    // Go to profile tab
    await page.click('[data-testid="profile-tab"]')
    
    // Update profile fields
    await page.fill('[data-testid="first-name-input"]', 'Updated')
    await page.fill('[data-testid="last-name-input"]', 'Name')
    await page.fill('[data-testid="bio-textarea"]', 'Updated bio for E2E testing')
    await page.fill('[data-testid="website-input"]', 'https://updated-website.com')
    await page.fill('[data-testid="location-input"]', 'Updated Location')
    
    // Save changes
    await page.click('[data-testid="save-profile-button"]')
    
    // Verify success message
    await expect(page.locator('[data-testid="profile-saved"]')).toBeVisible()
    
    // Verify updated values
    await expect(page.locator('[data-testid="first-name-input"]')).toHaveValue('Updated')
    await expect(page.locator('[data-testid="last-name-input"]')).toHaveValue('Name')
  })

  test('should upload profile picture', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    await page.click('[data-testid="profile-tab"]')
    
    // Upload profile picture
    const fileInput = page.locator('[data-testid="profile-picture-input"]')
    await fileInput.setInputFiles('tests/fixtures/test-image.jpg')
    
    // Should show upload preview
    await expect(page.locator('[data-testid="upload-preview"]')).toBeVisible()
    
    // Save changes
    await page.click('[data-testid="save-profile-button"]')
    
    // Verify success
    await expect(page.locator('[data-testid="profile-saved"]')).toBeVisible()
  })

  test('should change password successfully', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    
    // Go to security tab
    await page.click('[data-testid="security-tab"]')
    
    // Fill password change form
    await page.fill('[data-testid="current-password-input"]', testUsers.existingUser.password)
    await page.fill('[data-testid="new-password-input"]', 'NewPassword123!')
    await page.fill('[data-testid="confirm-password-input"]', 'NewPassword123!')
    
    // Submit password change
    await page.click('[data-testid="change-password-button"]')
    
    // Verify success message
    await expect(page.locator('[data-testid="password-changed"]')).toBeVisible()
    
    // Should show password strength indicator
    await expect(page.locator('[data-testid="password-strength"]')).toBeVisible()
  })

  test('should enable two-factor authentication', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    await page.click('[data-testid="security-tab"]')
    
    // Enable 2FA
    await page.click('[data-testid="enable-2fa-button"]')
    
    // Should show 2FA setup modal
    await expect(page.locator('[data-testid="2fa-modal"]')).toBeVisible()
    await expect(page.locator('[data-testid="qr-code"]')).toBeVisible()
    await expect(page.locator('[data-testid="backup-codes"]')).toBeVisible()
    
    // Complete 2FA setup (mock)
    await page.fill('[data-testid="verification-code-input"]', '123456')
    await page.click('[data-testid="verify-2fa-button"]')
    
    // Verify 2FA is enabled
    await expect(page.locator('[data-testid="2fa-enabled"]')).toBeVisible()
  })

  test('should manage notification preferences', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    await page.click('[data-testid="notifications-tab"]')
    
    // Update notification settings
    await page.uncheck('[data-testid="email-notifications"]')
    await page.check('[data-testid="push-notifications"]')
    await page.check('[data-testid="project-updates"]')
    await page.uncheck('[data-testid="marketing-emails"]')
    await page.check('[data-testid="security-alerts"]')
    
    // Save preferences
    await page.click('[data-testid="save-notifications-button"]')
    
    // Verify success message
    await expect(page.locator('[data-testid="notifications-saved"]')).toBeVisible()
    
    // Verify settings are saved
    await expect(page.locator('[data-testid="email-notifications"]')).not.toBeChecked()
    await expect(page.locator('[data-testid="push-notifications"]')).toBeChecked()
  })

  test('should manage API keys', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    await page.click('[data-testid="security-tab"]')
    
    // Go to API keys section
    await page.click('[data-testid="api-keys-subtab"]')
    
    // Should show API keys management
    await expect(page.locator('[data-testid="api-keys-list"]')).toBeVisible()
    await expect(page.locator('[data-testid="create-api-key-button"]')).toBeVisible()
    
    // Create new API key
    await page.click('[data-testid="create-api-key-button"]')
    await page.fill('[data-testid="key-name-input"]', 'E2E Test Key')
    await page.selectOption('[data-testid="key-permissions"]', 'read')
    await page.click('[data-testid="generate-key-button"]')
    
    // Should show generated key
    await expect(page.locator('[data-testid="generated-key"]')).toBeVisible()
    await expect(page.locator('[data-testid="copy-key-button"]')).toBeVisible()
    
    // Save key
    await page.click('[data-testid="save-api-key-button"]')
    await expect(page.locator('[data-testid="api-key-created"]')).toBeVisible()
  })

  test('should manage connected accounts', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    await page.click('[data-testid="profile-tab"]')
    
    // Go to connected accounts
    await page.click('[data-testid="connected-accounts-subtab"]')
    
    // Should show connected accounts
    await expect(page.locator('[data-testid="connected-accounts"]')).toBeVisible()
    
    // Connect GitHub account
    await page.click('[data-testid="connect-github-button"]')
    
    // Should redirect to GitHub OAuth
    await expect(page.url()).toContain('github.com')
    
    // Go back and verify connection status
    await page.goto('/settings')
    await page.click('[data-testid="profile-tab"]')
    await page.click('[data-testid="connected-accounts-subtab"]')
    await expect(page.locator('[data-testid="github-connected"]')).toBeVisible()
  })

  test('should handle account deletion', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    
    // Go to danger zone
    await page.click('[data-testid="danger-zone-tab"]')
    
    // Should show danger zone
    await expect(page.locator('[data-testid="danger-zone"]')).toBeVisible()
    await expect(page.locator('[data-testid="delete-account-button"]')).toBeVisible()
    
    // Start account deletion
    await page.click('[data-testid="delete-account-button"]')
    
    // Should show confirmation modal
    await expect(page.locator('[data-testid="delete-account-modal"]')).toBeVisible()
    await expect(page.locator('[data-testid="delete-confirmation-text"]')).toBeVisible()
    
    // Confirm deletion
    await page.fill('[data-testid="delete-confirmation-input"]', 'DELETE')
    await page.click('[data-testid="confirm-delete-account"]')
    
    // Should redirect to home
    await expect(page).toHaveURL('/')
    
    // Should be signed out
    await expect(page.locator('[data-testid="user-menu-button"]')).not.toBeVisible()
  })

  test('should show activity log', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    await page.click('[data-testid="security-tab"]')
    
    // Go to activity log
    await page.click('[data-testid="activity-log-subtab"]')
    
    // Should show activity log
    await expect(page.locator('[data-testid="activity-log"]')).toBeVisible()
    
    // Should have log entries
    const logEntries = await page.locator('[data-testid^="log-entry-"]').count()
    expect(logEntries).toBeGreaterThan(0)
    
    // Should show log details
    await expect(page.locator('[data-testid="log-timestamp"]')).toBeVisible()
    await expect(page.locator('[data-testid="log-action"]')).toBeVisible()
    await expect(page.locator('[data-testid="log-ip-address"]')).toBeVisible()
  })

  test('should export user data', async ({ page }: { page: Page }) => {
    await page.goto('/settings')
    await page.click('[data-testid="profile-tab"]')
    
    // Go to data export
    await page.click('[data-testid="data-export-subtab"]')
    
    // Should show export options
    await expect(page.locator('[data-testid="data-export"]')).toBeVisible()
    await expect(page.locator('[data-testid="export-projects-button"]')).toBeVisible()
    await expect(page.locator('[data-testid="export-profile-button"]')).toBeVisible()
    await expect(page.locator('[data-testid="export-all-data-button"]')).toBeVisible()
    
    // Export all data
    const downloadPromise = page.waitForEvent('download')
    await page.click('[data-testid="export-all-data-button"]')
    
    // Should start export
    await expect(page.locator('[data-testid="export-progress"]')).toBeVisible()
    
    // Wait for download
    const download = await downloadPromise
    expect(download.suggestedFilename()).toMatch(/\.zip$/)
  })
})
