import { test, expect, type Page } from '@playwright/test'

test.describe('Public Project Viewing', () => {
  test('should view public project page', async ({ page }: { page: Page }) => {
    // Visit a public project
    await page.goto('/p/test-project')
    
    // Should show project container
    await expect(page.locator('[data-testid="public-project-container"]')).toBeVisible()
    
    // Should show project details
    await expect(page.locator('[data-testid="project-title"]')).toBeVisible()
    await expect(page.locator('[data-testid="project-description"]')).toBeVisible()
    await expect(page.locator('[data-testid="project-author"]')).toBeVisible()
    await expect(page.locator('[data-testid="project-created-date"]')).toBeVisible()
  })

  test('should display project preview correctly', async ({ page }: { page: Page }) => {
    await page.goto('/p/test-project')
    
    // Should show project preview
    await expect(page.locator('[data-testid="project-preview"]')).toBeVisible()
    await expect(page.locator('[data-testid="preview-iframe"]')).toBeVisible()
    
    // Should have preview controls
    await expect(page.locator('[data-testid="preview-desktop"]')).toBeVisible()
    await expect(page.locator('[data-testid="preview-tablet"]')).toBeVisible()
    await expect(page.locator('[data-testid="preview-mobile"]')).toBeVisible()
  })

  test('should show project metadata', async ({ page }: { page: Page }) => {
    await page.goto('/p/test-project')
    
    // Should show project metadata
    await expect(page.locator('[data-testid="project-metadata"]')).toBeVisible()
    await expect(page.locator('[data-testid="project-tags"]')).toBeVisible()
    await expect(page.locator('[data-testid="project-technologies"]')).toBeVisible()
    await expect(page.locator('[data-testid="project-license"]')).toBeVisible()
    
    // Should show statistics
    await expect(page.locator('[data-testid="view-count"]')).toBeVisible()
    await expect(page.locator('[data-testid="like-count"]')).toBeVisible()
    await expect(page.locator('[data-testid="fork-count"]')).toBeVisible()
  })

  test('should allow code viewing', async ({ page }: { page: Page }) => {
    await page.goto('/p/test-project')
    
    // Click view code button
    await page.click('[data-testid="view-code-button"]')
    
    // Should show code modal
    await expect(page.locator('[data-testid="code-modal"]')).toBeVisible()
    await expect(page.locator('[data-testid="code-content"]')).toBeVisible()
    
    // Should have code language tabs
    await expect(page.locator('[data-testid="html-tab"]')).toBeVisible()
    await expect(page.locator('[data-testid="css-tab"]')).toBeVisible()
    await expect(page.locator('[data-testid="js-tab"]')).toBeVisible()
  })

  test('should handle project sharing', async ({ page }: { page: Page }) => {
    await page.goto('/p/test-project')
    
    // Should show share buttons
    await expect(page.locator('[data-testid="share-buttons"]')).toBeVisible()
    await expect(page.locator('[data-testid="share-twitter"]')).toBeVisible()
    await expect(page.locator('[data-testid="share-facebook"]')).toBeVisible()
    await expect(page.locator('[data-testid="share-linkedin"]')).toBeVisible()
    await expect(page.locator('[data-testid="copy-link-button"]')).toBeVisible()
    
    // Test copy link
    await page.click('[data-testid="copy-link-button"]')
    await expect(page.locator('[data-testid="link-copied"]')).toBeVisible()
  })

  test('should handle project liking', async ({ page }: { page: Page }) => {
    await page.goto('/p/test-project')
    
    // Should show like button
    await expect(page.locator('[data-testid="like-button"]')).toBeVisible()
    
    // Like project
    await page.click('[data-testid="like-button"]')
    
    // Should show liked state
    await expect(page.locator('[data-testid="like-button"]')).toHaveClass(/liked/)
    await expect(page.locator('[data-testid="like-count"]')).toContainText('1')
  })

  test('should handle project forking', async ({ page }: { page: Page }) => {
    await page.goto('/p/test-project')
    
    // Should show fork button
    await expect(page.locator('[data-testid="fork-button"]')).toBeVisible()
    
    // Fork project
    await page.click('[data-testid="fork-button"]')
    
    // Should show fork modal
    await expect(page.locator('[data-testid="fork-modal"]')).toBeVisible()
    await expect(page.locator('[data-testid="fork-project-name"]')).toBeVisible()
    
    // Fill fork details
    await page.fill('[data-testid="fork-project-name"]', 'Forked Test Project')
    await page.click('[data-testid="confirm-fork-button"]')
    
    // Should redirect to editor with forked project
    await expect(page).toHaveURL(/\/editor\/[a-zA-Z0-9-]+/)
  })

  test('should show author information', async ({ page }: { page: Page }) => {
    await page.goto('/p/test-project')
    
    // Should show author card
    await expect(page.locator('[data-testid="author-card"]')).toBeVisible()
    await expect(page.locator('[data-testid="author-avatar"]')).toBeVisible()
    await expect(page.locator('[data-testid="author-name"]')).toBeVisible()
    await expect(page.locator('[data-testid="author-bio"]')).toBeVisible()
    
    // Should show author projects link
    await expect(page.locator('[data-testid="author-projects-link"]')).toBeVisible()
  })

  test('should handle comments section', async ({ page }: { page: Page }) => {
    await page.goto('/p/test-project')
    
    // Should show comments section
    await expect(page.locator('[data-testid="comments-section"]')).toBeVisible()
    await expect(page.locator('[data-testid="comments-list"]')).toBeVisible()
    await expect(page.locator('[data-testid="add-comment-button"]')).toBeVisible()
    
    // Add comment (if signed in)
    await page.click('[data-testid="add-comment-button"]')
    await expect(page.locator('[data-testid="comment-form"]')).toBeVisible()
    await page.fill('[data-testid="comment-input"]', 'Great project! E2E test comment.')
    await page.click('[data-testid="submit-comment-button"]')
  })

  test('should handle responsive design', async ({ page }: { page: Page }) => {
    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/p/test-project')
    
    // Should show mobile layout
    await expect(page.locator('[data-testid="mobile-layout"]')).toBeVisible()
    await expect(page.locator('[data-testid="mobile-preview"]')).toBeVisible()
    
    // Test tablet view
    await page.setViewportSize({ width: 768, height: 1024 })
    await expect(page.locator('[data-testid="tablet-layout"]')).toBeVisible()
    
    // Test desktop view
    await page.setViewportSize({ width: 1920, height: 1080 })
    await expect(page.locator('[data-testid="desktop-layout"]')).toBeVisible()
  })

  test('should handle non-existent projects', async ({ page }: { page: Page }) => {
    // Visit non-existent project
    await page.goto('/p/non-existent-project')
    
    // Should show 404 page
    await expect(page.locator('[data-testid="not-found-page"]')).toBeVisible()
    await expect(page.locator('[data-testid="404-message"]')).toBeVisible()
    await expect(page.locator('[data-testid="back-to-home-button"]')).toBeVisible()
  })

  test('should handle private projects', async ({ page }: { page: Page }) => {
    // Visit private project
    await page.goto('/p/private-project')
    
    // Should show access denied
    await expect(page.locator('[data-testid="access-denied"]')).toBeVisible()
    await expect(page.locator('[data-testid="private-project-message"]')).toBeVisible()
    await expect(page.locator('[data-testid="sign-in-prompt"]')).toBeVisible()
  })

  test('should show related projects', async ({ page }: { page: Page }) => {
    await page.goto('/p/test-project')
    
    // Should show related projects section
    await expect(page.locator('[data-testid="related-projects"]')).toBeVisible()
    
    // Should have related project cards
    const relatedProjects = await page.locator('[data-testid^="related-project-"]').count()
    expect(relatedProjects).toBeGreaterThan(0)
    
    // Should be clickable
    await expect(page.locator('[data-testid="related-project-0"]')).toBeVisible()
  })

  test('should handle project download', async ({ page }: { page: Page }) => {
    await page.goto('/p/test-project')
    
    // Should show download button
    await expect(page.locator('[data-testid="download-button"]')).toBeVisible()
    
    // Click download
    await page.click('[data-testid="download-button"]')
    
    // Should show download options
    await expect(page.locator('[data-testid="download-options"]')).toBeVisible()
    await expect(page.locator('[data-testid="download-html"]')).toBeVisible()
    await expect(page.locator('[data-testid="download-react"]')).toBeVisible()
    await expect(page.locator('[data-testid="download-css"]')).toBeVisible()
    
    // Test HTML download
    const downloadPromise = page.waitForEvent('download')
    await page.click('[data-testid="download-html"]')
    const download = await downloadPromise
    expect(download.suggestedFilename()).toMatch(/\.html$/)
  })

  test('should show project activity', async ({ page }: { page: Page }) => {
    await page.goto('/p/test-project')
    
    // Should show activity section
    await expect(page.locator('[data-testid="project-activity"]')).toBeVisible()
    
    // Should show activity timeline
    await expect(page.locator('[data-testid="activity-timeline"]')).toBeVisible()
    await expect(page.locator('[data-testid="activity-entry"]')).toBeVisible()
    await expect(page.locator('[data-testid="activity-timestamp"]')).toBeVisible()
  })
})
