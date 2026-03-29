import { test, expect, type Page } from '@playwright/test'

// Test data
const testUsers = {
  newUser: {
    email: 'test-user+e2e@designos.app',
    password: 'TestPassword123!',
    firstName: 'Test',
    lastName: 'User'
  },
  existingUser: {
    email: 'test-existing@designos.app',
    password: 'ExistingPassword123!'
  }
}

const testProjects = {
  basic: {
    name: 'E2E Test Project',
    description: 'A test project for E2E testing'
  },
  aiGenerated: {
    prompt: 'Create a modern landing page for a SaaS product',
    framework: 'react',
    style: 'modern'
  }
}

// Helper functions
export async function signUp(page: Page, userData: any) {
  await page.goto('/sign-up')
  
  // Fill out sign up form
  await page.fill('[data-testid="email-input"]', userData.email)
  await page.fill('[data-testid="password-input"]', userData.password)
  await page.fill('[data-testid="first-name-input"]', userData.firstName)
  await page.fill('[data-testid="last-name-input"]', userData.lastName)
  
  // Accept terms
  await page.check('[data-testid="terms-checkbox"]')
  
  // Submit form
  await page.click('[data-testid="sign-up-button"]')
  
  // Wait for redirect to dashboard or onboarding
  await expect(page).toHaveURL(/\/(dashboard|onboarding)/)
}

export async function signIn(page: Page, userData: any) {
  await page.goto('/sign-in')
  
  // Fill sign in form
  await page.fill('[data-testid="email-input"]', userData.email)
  await page.fill('[data-testid="password-input"]', userData.password)
  
  // Submit form
  await page.click('[data-testid="sign-in-button"]')
  
  // Wait for redirect
  await expect(page).toHaveURL(/\/(dashboard|onboarding)/)
}

export async function completeOnboarding(page: Page) {
  // Check if on onboarding page
  if (page.url().includes('/onboarding')) {
    // Complete onboarding steps
    await page.click('[data-testid="onboarding-step-1"]')
    await page.click('[data-testid="onboarding-next"]')
    
    await page.click('[data-testid="onboarding-step-2"]')
    await page.click('[data-testid="onboarding-next"]')
    
    await page.click('[data-testid="onboarding-step-3"]')
    await page.click('[data-testid="onboarding-complete"]')
    
    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard')
  }
}

export async function generateAIDesign(page: Page, prompt: string, options: any = {}) {
  await page.goto('/ai-generator')
  
  // Fill in design prompt
  await page.fill('[data-testid="design-prompt"]', prompt)
  
  // Select framework if specified
  if (options.framework) {
    await page.selectOption('[data-testid="framework-select"]', options.framework)
  }
  
  // Select style if specified
  if (options.style) {
    await page.selectOption('[data-testid="style-select"]', options.style)
  }
  
  // Generate design
  await page.click('[data-testid="generate-button"]')
  
  // Wait for generation to complete
  await expect(page.locator('[data-testid="generation-complete"]')).toBeVisible({ timeout: 30000 })
  
  // Verify design was generated
  await expect(page.locator('[data-testid="design-preview"]')).toBeVisible()
}

export async function saveDesignAsProject(page: Page, projectName: string) {
  // Click save button
  await page.click('[data-testid="save-design-button"]')
  
  // Fill in project details
  await page.fill('[data-testid="project-name-input"]', projectName)
  await page.fill('[data-testid="project-description-input"]', 'Generated via E2E test')
  
  // Save project
  await page.click('[data-testid="save-project-button"]')
  
  // Wait for success message
  await expect(page.locator('[data-testid="save-success-message"]')).toBeVisible()
}

export async function deleteProject(page: Page, projectName: string) {
  // Click delete button
  await page.click('[data-testid="delete-project-button"]')
  
  // Confirm deletion
  await page.click('[data-testid="confirm-delete-button"]')
  
  // Wait for success message
  await expect(page.locator('[data-testid="delete-success-message"]')).toBeVisible()
}

export async function createNewProject(page: Page, projectData: any) {
  await page.goto('/projects')
  
  // Click new project button
  await page.click('[data-testid="new-project-button"]')
  
  // Fill in project details
  await page.fill('[data-testid="project-name-input"]', projectData.name)
  await page.fill('[data-testid="project-description-input"]', projectData.description)
  
  // Create project
  await page.click('[data-testid="create-project-button"]')
  
  // Wait for success message
  await expect(page.locator('[data-testid="create-success-message"]')).toBeVisible()
}

export async function exportDesign(page: Page, format: string = 'html') {
  // Click export button
  await page.click('[data-testid="export-button"]')
  
  // Select export format
  await page.selectOption('[data-testid="export-format-select"]', format)
  
  // Start export
  await page.click('[data-testid="start-export-button"]')
  
  // Wait for export to complete
  await expect(page.locator('[data-testid="export-complete"]')).toBeVisible({ timeout: 30000 })
  
  // Download file
  const downloadPromise = page.waitForEvent('download')
  await page.click('[data-testid="download-button"]')
  const download = await downloadPromise
  
  return download
}

export async function openProject(page: Page, projectSlug: string) {
  await page.goto(`/projects/${projectSlug}`)
}

export async function publishProject(page: Page, projectSlug: string) {
  await page.goto(`/projects/${projectSlug}`)
  
  // Click publish button
  await page.click('[data-testid="publish-button"]')
  
  // Fill in publish details
  await page.fill('[data-testid="publish-title-input"]', 'Published E2E Test Project')
  await page.fill('[data-testid="publish-description-input"]', 'This project was published via E2E test')
  
  // Set visibility to public
  await page.selectOption('[data-testid="visibility-select"]', 'public')
  
  // Publish
  await page.click('[data-testid="confirm-publish-button"]')
  
  // Wait for success
  await expect(page.locator('[data-testid="publish-success"]')).toBeVisible()
}

export async function subscribeToPlan(page: Page, plan: string = 'pro') {
  await page.goto('/billing')
  
  // Select plan
  await page.click(`[data-testid="plan-${plan}"]`)
  
  // Start checkout
  await page.click('[data-testid="subscribe-button"]')
  
  // Fill in test card details (in test mode)
  await page.fill('[data-testid="card-number-input"]', '4242424242424242')
  await page.fill('[data-testid="card-expiry-input"]', '12/25')
  await page.fill('[data-testid="card-cvc-input"]', '123')
  await page.fill('[data-testid="card-name-input"]', 'Test User')
  
  // Complete subscription
  await page.click('[data-testid="complete-subscription-button"]')
  
  // Wait for success
  await expect(page.locator('[data-testid="subscription-success"]')).toBeVisible()
}

export async function cancelSubscription(page: Page) {
  await page.goto('/billing')
  
  // Click cancel subscription
  await page.click('[data-testid="cancel-subscription-button"]')
  
  // Confirm cancellation
  await page.click('[data-testid="confirm-cancel-button"]')
  
  // Wait for confirmation
  await expect(page.locator('[data-testid="cancellation-success"]')).toBeVisible()
}

export async function signOut(page: Page) {
  // Click user menu
  await page.click('[data-testid="user-menu-button"]')
  
  // Click sign out
  await page.click('[data-testid="sign-out-button"]')
  
  // Wait for redirect to home
  await expect(page).toHaveURL('/')
}

// Test utilities
export { testUsers, testProjects }
