---
name: testing
applies-to: every new feature - unit tests and E2E tests are part of done
---

# Testing Skill

A feature is not done without tests. Tests are written as features are built,
not batched at the end. Every new API route and every new UI flow gets tested.

## VITEST - UNIT TESTS

```typescript
// __tests__/api/projects.test.ts
import { describe, it, expect, beforeEach } from "vitest"
import { CreateProjectSchema } from "@/schemas"

describe("CreateProjectSchema", () => {
  it("accepts valid project data", () => {
    const result = CreateProjectSchema.safeParse({ name: "My Project" })
    expect(result.success).toBe(true)
  })

  it("rejects empty name", () => {
    const result = CreateProjectSchema.safeParse({ name: "" })
    expect(result.success).toBe(false)
    expect(result.error?.flatten().fieldErrors.name).toBeDefined()
  })

  it("rejects XSS in name", () => {
    const result = CreateProjectSchema.safeParse({ name: '<script>alert("xss")</script>' })
    expect(result.success).toBe(false)
  })

  it("rejects name over 100 characters", () => {
    const result = CreateProjectSchema.safeParse({ name: "a".repeat(101) })
    expect(result.success).toBe(false)
  })
})
```

## PLAYWRIGHT - E2E CRITICAL PATHS

```typescript
// e2e/generate-and-export.spec.ts
import { test, expect } from "@playwright/test"

test("user can generate a design and export it", async ({ page }) => {
  // Sign in (use a test account)
  await page.goto("/sign-in")
  await page.fill("[name=email]", process.env.TEST_USER_EMAIL!)
  await page.fill("[name=password]", process.env.TEST_USER_PASSWORD!)
  await page.click("[type=submit]")
  await page.waitForURL("**/dashboard")

  // Create new project
  await page.click("[data-testid=new-project-btn]")
  await page.fill("[data-testid=project-name-input]", "Test Project")
  await page.click("[data-testid=create-project-btn]")
  await page.waitForURL("**/editor/**")

  // Generate a design
  await page.fill("[data-testid=prompt-input]", "Dark landing page for a fintech startup")
  await page.press("[data-testid=prompt-input]", "Enter")

  // Wait for generation to complete (max 15 seconds)
  await page.waitForSelector("[data-testid=design-iframe]", { timeout: 15000 })
  const iframe = page.locator("[data-testid=design-iframe]")
  await expect(iframe).toBeVisible()

  // Copy HTML export
  await page.click("[data-testid=export-btn]")
  await page.click("[data-testid=copy-html-btn]")
  const clipText = await page.evaluate(() => navigator.clipboard.readText())
  expect(clipText).toContain("<!DOCTYPE html>")
})

// e2e/security.spec.ts
test("RLS prevents cross-user data access", async ({ browser }) => {
  const contextA = await browser.newContext()
  const contextB = await browser.newContext()

  // User A creates a project
  const pageA = await contextA.newPage()
  // ... sign in as user A, create project, get project ID
  const projectId = "test-project-id"

  // User B tries to access User A's project via API
  const pageB = await contextB.newPage()
  // ... sign in as user B
  const res = await pageB.request.get(`/api/projects/${projectId}`)
  expect(res.status()).toBe(403) // Must be forbidden - never 200

  await contextA.close()
  await contextB.close()
})

test("rate limiting fires at correct threshold", async ({ request }) => {
  // Send 12 requests rapidly to the AI generation endpoint
  const responses = await Promise.all(
    Array.from({ length: 12 }, () =>
      request.post("/api/ai/generate", { data: { prompt: "test", mode: "landing", styles: [] } })
    )
  )
  const rateLimited = responses.filter(r => r.status() === 429)
  expect(rateLimited.length).toBeGreaterThan(0)
})
```

## SECURITY TESTS TO RUN BEFORE EVERY DEPLOY

```bash
# 1. Scan git history for leaked secrets
git log --all --full-diff -p | grep -E "(sk-ant|sk_live|whsec|eyJ[a-zA-Z0-9]{20})" && echo "SECRET FOUND" || echo "Clean"

# 2. Dependency vulnerability scan
npm audit --audit-level=high

# 3. TypeScript type check (zero errors required)
npm run type-check

# 4. ESLint (zero errors required)
npm run lint

# 5. Run all unit tests
npm run test

# 6. Run E2E critical path tests
npm run test:e2e
```

## COMPONENT TESTING

```typescript
// __tests__/components/Button.test.tsx
import { render, screen, fireEvent } from "@testing-library/react"
import { Button } from "@/components/ui/Button"

describe("Button", () => {
  it("renders with correct text", () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument()
  })

  it("calls onClick when clicked", () => {
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Click me</Button>)
    
    fireEvent.click(screen.getByRole("button"))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it("shows loading state", () => {
    render(<Button isLoading>Loading</Button>)
    
    const button = screen.getByRole("button")
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute("aria-busy", "true")
  })

  it("has accessible focus ring", () => {
    render(<Button>Click me</Button>)
    
    const button = screen.getByRole("button")
    expect(button).toHaveClass("focus-visible:ring-2")
  })
})
```

## HOOK TESTING

```typescript
// __tests__/hooks/use-projects.test.ts
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useProjects } from "@/hooks/use-projects"

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe("useProjects", () => {
  it("loads projects successfully", async () => {
    const { result } = renderHook(() => useProjects(), { wrapper: createWrapper() })

    expect(result.current.isLoading).toBe(true)

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
      expect(result.current.data).toBeDefined()
    })
  })

  it("handles loading state correctly", () => {
    const { result } = renderHook(() => useProjects(), { wrapper: createWrapper() })

    expect(result.current.isLoading).toBe(true)
    expect(result.current.isError).toBe(false)
    expect(result.current.data).toBeUndefined()
  })
})
```

## API TESTING

```typescript
// __tests__/api/projects.test.ts
import { describe, it, expect, beforeEach, vi } from "vitest"
import { POST } from "@/app/api/projects/route"
import { NextRequest } from "next/server"

// Mock dependencies
vi.mock("@/lib/db", () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    project: { create: vi.fn() },
  },
}))

vi.mock("@/utils/supabase/server", () => ({
  createClient: () => ({
    auth: { getUser: vi.fn() },
  }),
}))

describe("/api/projects", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("creates a project successfully", async () => {
    // Mock auth
    const mockUser = { id: "user-123", email: "test@example.com" }
    vi.mocked(createClient().auth.getUser).mockResolvedValue({ data: { user: mockUser }, error: null })

    // Mock database user
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "db-user-123", plan: "PRO" })

    // Mock project creation
    const mockProject = { id: "project-123", name: "Test Project" }
    vi.mocked(prisma.project.create).mockResolvedValue(mockProject)

    const request = new NextRequest("http://localhost/api/projects", {
      method: "POST",
      body: JSON.stringify({ name: "Test Project" }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.data).toEqual(mockProject)
    expect(prisma.project.create).toHaveBeenCalledWith({
      data: { name: "Test Project", userId: "db-user-123" },
    })
  })

  it("rejects unauthorized requests", async () => {
    // Mock no user
    vi.mocked(createClient().auth.getUser).mockResolvedValue({ data: { user: null }, error: new Error("No user") })

    const request = new NextRequest("http://localhost/api/projects", {
      method: "POST",
      body: JSON.stringify({ name: "Test Project" }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe("Unauthorized")
  })

  it("validates input data", async () => {
    // Mock auth
    vi.mocked(createClient().auth.getUser).mockResolvedValue({ data: { user: { id: "user-123" } }, error: null })
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "db-user-123" })

    const request = new NextRequest("http://localhost/api/projects", {
      method: "POST",
      body: JSON.stringify({ name: "" }), // Invalid: empty name
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe("Validation failed")
  })
})
```

## VISUAL REGRESSION TESTING

```typescript
// e2e/visual-regression.spec.ts
import { test, expect } from "@playwright/test"

test("homepage visual regression", async ({ page }) => {
  await page.goto("/")
  
  // Wait for page to fully load
  await page.waitForLoadState("networkidle")
  
  // Take screenshot and compare with baseline
  await expect(page).toHaveScreenshot("homepage.png", {
    fullPage: true,
    animations: "disabled",
  })
})

test("design editor visual regression", async ({ page }) => {
  // Sign in and create project
  await signIn(page)
  await createProject(page, "Test Project")
  
  // Wait for editor to load
  await page.waitForSelector("[data-testid=design-canvas]")
  
  await expect(page.locator("[data-testid=design-editor]")).toHaveScreenshot("editor.png", {
    fullPage: false,
  })
})
```

## PERFORMANCE TESTING

```typescript
// e2e/performance.spec.ts
import { test, expect } from "@playwright/test"

test("page load performance", async ({ page }) => {
  const startTime = Date.now()
  
  await page.goto("/")
  await page.waitForLoadState("networkidle")
  
  const loadTime = Date.now() - startTime
  
  // Page should load in under 3 seconds
  expect(loadTime).toBeLessThan(3000)
  
  // Check Core Web Vitals
  const metrics = await page.evaluate(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming
    return {
      LCP: navigation.loadEventEnd - navigation.fetchStart,
      FCP: navigation.loadEventEnd - navigation.fetchStart,
    }
  })
  
  expect(metrics.LCP).toBeLessThan(2500) // Largest Contentful Paint
  expect(metrics.FCP).toBeLessThan(1500) // First Contentful Paint
})

test("AI generation performance", async ({ page }) => {
  await signIn(page)
  await createProject(page, "Performance Test")
  
  const startTime = Date.now()
  
  await page.fill("[data-testid=prompt-input]", "Simple landing page")
  await page.click("[data-testid=generate-btn]")
  
  // Wait for first token
  await page.waitForFunction(() => {
    return page.evaluate(() => window.firstTokenReceived)
  }, { timeout: 10000 })
  
  const firstTokenTime = Date.now() - startTime
  
  // First token should arrive in under 800ms
  expect(firstTokenTime).toBeLessThan(800)
})
```

## ACCESSIBILITY TESTING

```typescript
// e2e/accessibility.spec.ts
import { test, expect } from "@playwright/test"
import { injectAxe, checkA11y } from "axe-playwright"

test("homepage accessibility", async ({ page }) => {
  await page.goto("/")
  await injectAxe(page)
  
  await checkA11y(page, null, {
    detailedReport: true,
    rules: {
      // Custom rules for DesignOS
      "color-contrast": { enabled: true },
      "keyboard-navigation": { enabled: true },
      "aria-labels": { enabled: true },
    },
  })
})

test("keyboard navigation", async ({ page }) => {
  await page.goto("/")
  
  // Tab through interactive elements
  await page.keyboard.press("Tab")
  
  const focusedElement = await page.evaluate(() => document.activeElement?.tagName)
  expect(focusedElement).toBe("BUTTON") // First focusable element should be a button
  
  // Ensure all interactive elements are reachable
  const interactiveElements = await page.locator("button, a, input, select, textarea").count()
  
  for (let i = 0; i < interactiveElements; i++) {
    await page.keyboard.press("Tab")
    const focused = await page.evaluate(() => document.activeElement)
    expect(focused).toBeTruthy()
  }
})
```

## TEST UTILITIES

```typescript
// __tests__/utils/test-helpers.ts
export const mockUser = {
  id: "test-user-id",
  email: "test@example.com",
  name: "Test User",
  plan: "PRO" as const,
}

export const mockProject = {
  id: "test-project-id",
  name: "Test Project",
  userId: mockUser.id,
  htmlContent: "<html><body><h1>Test</h1></body></html>",
}

export function createMockRequest(body: any, method = "POST"): NextRequest {
  return new NextRequest("http://localhost/test", {
    method,
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  })
}

export function mockSupabaseAuth(user: any = mockUser) {
  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user }, error: null }),
    },
  }
}

// Test database setup
export async function setupTestDatabase() {
  // Use test database URL
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
  
  // Run migrations
  await runMigrations()
  
  // Seed test data
  await seedTestData()
}

export async function cleanupTestDatabase() {
  // Clean up test data
  await clearTestData()
}
```

## COVERAGE REQUIREMENTS

```json
// package.json
{
  "scripts": {
    "test": "vitest",
    "test:coverage": "vitest --coverage",
    "test:e2e": "playwright test",
    "test:all": "npm run test:coverage && npm run test:e2e"
  },
  "vitest": {
    "coverage": {
      "provider": "v8",
      "threshold": {
        "global": {
          "branches": 80,
          "functions": 80,
          "lines": 80,
          "statements": 80
        }
      }
    }
  }
}
```

## CONTINUOUS INTEGRATION

```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: "18"
          cache: "npm"
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run unit tests
        run: npm run test:coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
      
      - name: Install Playwright
        run: npx playwright install
      
      - name: Run E2E tests
        run: npm run test:e2e
      
      - name: Security audit
        run: npm audit --audit-level=high
```
