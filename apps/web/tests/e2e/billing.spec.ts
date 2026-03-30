import { test, expect, type Page } from '@playwright/test'
import { signIn, subscribeToPlan, testUsers } from './helpers'

test.describe('Billing Workflows', () => {
  test.beforeEach(async ({ page }: { page: Page }) => {
    await signIn(page, testUsers.existingUser)
  })

  test('should load billing page correctly', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    
    // Should show billing container
    await expect(page.locator('[data-testid="billing-container"]')).toBeVisible()
    
    // Should show current plan
    await expect(page.locator('[data-testid="current-plan"]')).toBeVisible()
    await expect(page.locator('[data-testid="plan-features"]')).toBeVisible()
  })

  test('should display pricing plans', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    
    // Should show pricing cards
    await expect(page.locator('[data-testid="pricing-plans"]')).toBeVisible()
    await expect(page.locator('[data-testid="free-plan"]')).toBeVisible()
    await expect(page.locator('[data-testid="pro-plan"]')).toBeVisible()
    await expect(page.locator('[data-testid="enterprise-plan"]')).toBeVisible()
    
    // Should show plan comparisons
    await expect(page.locator('[data-testid="plan-comparison"]')).toBeVisible()
  })

  test('should upgrade to pro plan', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    
    // Should show current free plan
    await expect(page.locator('[data-testid="current-plan"]')).toContainText('Free')
    
    // Upgrade to pro
    await subscribeToPlan(page, 'pro')
    
    // Verify upgrade
    await expect(page.locator('[data-testid="current-plan"]')).toContainText('Pro')
    await expect(page.locator('[data-testid="subscription-success"]')).toBeVisible()
    
    // Should show pro features
    await expect(page.locator('[data-testid="pro-features"]')).toBeVisible()
  })

  test('should upgrade to enterprise plan', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    
    // Upgrade to enterprise
    await subscribeToPlan(page, 'enterprise')
    
    // Verify upgrade
    await expect(page.locator('[data-testid="current-plan"]')).toContainText('Enterprise')
    await expect(page.locator('[data-testid="subscription-success"]')).toBeVisible()
    
    // Should show enterprise features
    await expect(page.locator('[data-testid="enterprise-features"]')).toBeVisible()
  })

  test('should handle payment method updates', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    
    // Go to payment methods
    await page.click('[data-testid="payment-methods-tab"]')
    
    // Should show current payment methods
    await expect(page.locator('[data-testid="payment-methods"]')).toBeVisible()
    await expect(page.locator('[data-testid="add-payment-method-button"]')).toBeVisible()
    
    // Add new payment method
    await page.click('[data-testid="add-payment-method-button"]')
    
    // Fill in card details
    await page.fill('[data-testid="card-number-input"]', '4242424242424242')
    await page.fill('[data-testid="card-expiry-input"]', '12/25')
    await page.fill('[data-testid="card-cvc-input"]', '123')
    await page.fill('[data-testid="card-name-input"]', 'Test User')
    await page.fill('[data-testid="card-billing-zip"]', '12345')
    
    // Save payment method
    await page.click('[data-testid="save-payment-method"]')
    
    // Verify success
    await expect(page.locator('[data-testid="payment-method-added"]')).toBeVisible()
  })

  test('should show billing history', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    
    // Go to billing history
    await page.click('[data-testid="billing-history-tab"]')
    
    // Should show billing history
    await expect(page.locator('[data-testid="billing-history"]')).toBeVisible()
    
    // Should have history entries (may be empty for test user)
    await expect(page.locator('[data-testid="history-table"]')).toBeVisible()
    await expect(page.locator('[data-testid="history-date"]')).toBeVisible()
    await expect(page.locator('[data-testid="history-description"]')).toBeVisible()
    await expect(page.locator('[data-testid="history-amount"]')).toBeVisible()
  })

  test('should handle subscription cancellation', async ({ page }: { page: Page }) => {
    // First upgrade to pro
    await subscribeToPlan(page, 'pro')
    
    // Then cancel subscription
    await page.goto('/billing')
    await page.click('[data-testid="cancel-subscription-button"]')
    
    // Should show cancellation modal
    await expect(page.locator('[data-testid="cancellation-modal"]')).toBeVisible()
    await expect(page.locator('[data-testid="cancellation-reason"]')).toBeVisible()
    
    // Select cancellation reason
    await page.selectOption('[data-testid="cancellation-reason"]', 'too-expensive')
    await page.fill('[data-testid="cancellation-feedback"]', 'E2E test cancellation')
    
    // Confirm cancellation
    await page.click('[data-testid="confirm-cancellation-button"]')
    
    // Verify cancellation
    await expect(page.locator('[data-testid="cancellation-success"]')).toBeVisible()
    await expect(page.locator('[data-testid="subscription-status"]')).toContainText('Cancelled')
  })

  test('should handle plan changes', async ({ page }: { page: Page }) => {
    // Start with pro plan
    await subscribeToPlan(page, 'pro')
    
    // Change to enterprise
    await page.goto('/billing')
    await page.click('[data-testid="change-plan-button"]')
    
    // Should show plan change options
    await expect(page.locator('[data-testid="plan-change-modal"]')).toBeVisible()
    
    // Select enterprise plan
    await page.click('[data-testid="select-enterprise"]')
    
    // Confirm plan change
    await page.click('[data-testid="confirm-plan-change"]')
    
    // Verify plan change
    await expect(page.locator('[data-testid="current-plan"]')).toContainText('Enterprise')
  })

  test('should show usage statistics', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    
    // Go to usage tab
    await page.click('[data-testid="usage-tab"]')
    
    // Should show usage statistics
    await expect(page.locator('[data-testid="usage-stats"]')).toBeVisible()
    await expect(page.locator('[data-testid="ai-generations-usage"]')).toBeVisible()
    await expect(page.locator('[data-testid="projects-usage"]')).toBeVisible()
    await expect(page.locator('[data-testid="storage-usage"]')).toBeVisible()
    await expect(page.locator('[data-testid="bandwidth-usage"]')).toBeVisible()
    
    // Should show usage charts
    await expect(page.locator('[data-testid="usage-chart"]')).toBeVisible()
  })

  test('should handle invoice downloads', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    await page.click('[data-testid="billing-history-tab"]')
    
    // Look for downloadable invoices
    const downloadButtons = await page.locator('[data-testid^="download-invoice-"]').count()
    
    if (downloadButtons > 0) {
      // Download first invoice
      const downloadPromise = page.waitForEvent('download')
      await page.click('[data-testid="download-invoice-0"]')
      const download = await downloadPromise
      
      expect(download.suggestedFilename()).toMatch(/\.pdf$/)
    }
  })

  test('should handle tax information', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    await page.click('[data-testid="tax-information-tab"]')
    
    // Should show tax information form
    await expect(page.locator('[data-testid="tax-information"]')).toBeVisible()
    await expect(page.locator('[data-testid="tax-id-input"]')).toBeVisible()
    await expect(page.locator('[data-testid="tax-address-input"]')).toBeVisible()
    
    // Update tax information
    await page.fill('[data-testid="tax-id-input"]', 'E2E-TAX-ID')
    await page.fill('[data-testid="tax-address-input"]', '123 Tax Street, Tax City, TC 12345')
    
    // Save tax information
    await page.click('[data-testid="save-tax-information"]')
    
    // Verify success
    await expect(page.locator('[data-testid="tax-info-saved"]')).toBeVisible()
  })

  test('should show refund policy', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    
    // Go to refund policy
    await page.click('[data-testid="refund-policy-tab"]')
    
    // Should show refund policy
    await expect(page.locator('[data-testid="refund-policy"]')).toBeVisible()
    await expect(page.locator('[data-testid="refund-terms"]')).toBeVisible()
    await expect(page.locator('[data-testid="request-refund-button"]')).toBeVisible()
  })

  test('should handle team billing', async ({ page }: { page: Page }) => {
    await page.goto('/billing')
    await page.click('[data-testid="team-billing-tab"]')
    
    // Should show team billing options
    await expect(page.locator('[data-testid="team-billing"]')).toBeVisible()
    await expect(page.locator('[data-testid="team-members"]')).toBeVisible()
    await expect(page.locator('[data-testid="invite-team-member-button"]')).toBeVisible()
    
    // Invite team member
    await page.click('[data-testid="invite-team-member-button"]')
    await page.fill('[data-testid="member-email-input"]', 'team-member@designos.app')
    await page.selectOption('[data-testid="member-role"]', 'editor')
    await page.click('[data-testid="send-invitation-button"]')
    
    // Verify invitation sent
    await expect(page.locator('[data-testid="invitation-sent"]')).toBeVisible()
  })
})
