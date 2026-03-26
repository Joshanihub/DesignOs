import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"

// Public routes that don't require authentication
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)", 
  "/api/webhooks(.*)",
  "/api/user/onboarding(.*)",
  "/api/user/onboarding-status(.*)",
  "/api/designs(.*)",
  "/ai-generator",
  "/pricing",
  "/about",
  "/docs(.*)",
  "/blog(.*)",
  "/showcase(.*)",
  "/p/(.*)",
  "/api/health",
  "/api/ai/generate",
  "/api/ai/critique",
  "/api/ai/accessibility",
  "/api/ai/copy",
  "/api/ai/brief",
  "/api/ai/shuffle",
  "/api/search(.*)",
  "/api/components(.*)",
  "/api/templates(.*)"
])

// Protected routes that require authentication
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/projects(.*)",
  "/editor/(.*)",
  "/settings(.*)",
  "/billing(.*)",
  "/team(.*)",
  "/analytics(.*)",
  "/api/projects(.*)",
  "/api/user(.*)",
  "/api/organizations(.*)",
  "/api/ai/generations(.*)",
  "/api/comments(.*)",
  "/api/analytics(.*)",
  "/api/exports(.*)",
  "/api/stripe/webhooks(.*)"
])

// Admin routes that require admin privileges
const isAdminRoute = createRouteMatcher([
  "/admin(.*)",
  "/api/admin(.*)",
  "/api/components(.*)" // Component management
])

export default clerkMiddleware((auth, req) => {
  const { userId, sessionClaims } = auth()

  // Allow public routes
  if (isPublicRoute(req)) {
    return
  }

  // Protect all other routes
  if (!userId) {
    auth.protect()
  }

  // Check admin routes
  if (isAdminRoute(req)) {
    const userRole = sessionClaims?.role as string
    if (!userRole || !['admin', 'owner'].includes(userRole.toLowerCase())) {
      return new Response('Unauthorized', { status: 403 })
    }
  }

  // Check organization access for team routes
  if (req.nextUrl.pathname.startsWith('/team/') || req.nextUrl.pathname.startsWith('/api/organizations/')) {
    const userPlan = sessionClaims?.plan as string
    if (!userPlan || !['team', 'enterprise'].includes(userPlan.toLowerCase())) {
      return new Response('Upgrade to Team plan required', { status: 403 })
    }
  }

  // Check pro plan for advanced features
  const proFeatures = [
    '/projects/export',
    '/api/exports',
    '/api/ai/critique',
    '/api/ai/accessibility',
    '/api/ai/copy',
    '/api/ai/brief'
  ]
  
  if (proFeatures.some(feature => req.nextUrl.pathname.startsWith(feature))) {
    const userPlan = sessionClaims?.plan as string
    if (!userPlan || !['pro', 'team', 'enterprise'].includes(userPlan.toLowerCase())) {
      return new Response('Upgrade to Pro plan required', { status: 403 })
    }
  }

  // Rate limiting for AI endpoints
  const aiEndpoints = [
    '/api/ai/generate',
    '/api/ai/critique', 
    '/api/ai/accessibility',
    '/api/ai/copy',
    '/api/ai/brief',
    '/api/ai/shuffle'
  ]

  if (aiEndpoints.some(endpoint => req.nextUrl.pathname.startsWith(endpoint))) {
    const aiGenerationsUsed = sessionClaims?.aiGenerationsUsed as number || 0
    const aiGenerationsLimit = sessionClaims?.aiGenerationsLimit as number || 10
    
    if (aiGenerationsUsed >= aiGenerationsLimit) {
      return new Response('AI generation limit reached', { 
        status: 429,
        headers: {
          'X-RateLimit-Limit': aiGenerationsLimit.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        }
      })
    }
  }
})

export const config = {
  matcher: [
    "/((?!.+\\.[\\w]+$|_next).*)",
    "/", 
    "/(api|trpc)(.*)",
    "/sign-in(.*)",
    "/sign-up(.*)"
  ],
}
