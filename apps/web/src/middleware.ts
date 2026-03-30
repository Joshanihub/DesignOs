import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Comprehensive security headers configuration
const securityHeaders = {
  // Content Security Policy
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://clerk.accounts.dev https://js.stripe.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "connect-src 'self' https://api.clerk.dev https://api.stripe.com https://api.anthropic.com",
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests"
  ].join('; '),
  
  // Other security headers
  'X-DNS-Prefetch-Control': 'on',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': [
    'camera=()',
    'microphone=()',
    'geolocation=()',
    'payment=()',
    'usb=()',
    'magnetometer=()',
    'gyroscope=()',
    'accelerometer=()'
  ].join(','),
  
  // Performance and caching headers
  'X-Download-Options': 'noopen',
  'X-Permitted-Cross-Domain-Policies': 'none',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'cross-origin'
}

// Rate limiting configuration
const rateLimits = {
  '/api/ai/generate': { requests: 10, window: 60000 }, // 10 requests per minute
  '/api/ai/critique': { requests: 20, window: 60000 },  // 20 requests per minute
  '/api/ai/accessibility': { requests: 15, window: 60000 }, // 15 requests per minute
  '/api/ai/copy': { requests: 25, window: 60000 }, // 25 requests per minute
  '/api/ai/brief': { requests: 20, window: 60000 }, // 20 requests per minute
  '/api/ai/shuffle': { requests: 30, window: 60000 }, // 30 requests per minute
  '/api/projects': { requests: 100, window: 60000 }, // 100 requests per minute
  '/api/designs': { requests: 50, window: 60000 }, // 50 requests per minute
  '/api/search': { requests: 60, window: 60000 }, // 60 requests per minute
}

// In-memory rate limiting store (for production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

function getRateLimitKey(req: Request): string {
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
  const url = new URL(req.url)
  const path = url.pathname
  return `${ip}:${path}`
}

function checkRateLimit(req: Request): { allowed: boolean; headers: Record<string, string> } {
  const url = new URL(req.url)
  const path = url.pathname
  const limit = rateLimits[path as keyof typeof rateLimits]
  
  if (!limit) {
    return { allowed: true, headers: {} }
  }

  const key = getRateLimitKey(req)
  const now = Date.now()
  const record = rateLimitStore.get(key)

  if (!record || now > record.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + limit.window })
    return {
      allowed: true,
      headers: {
        'X-RateLimit-Limit': limit.requests.toString(),
        'X-RateLimit-Remaining': (limit.requests - 1).toString(),
        'X-RateLimit-Reset': new Date(record?.resetTime || now + limit.window).toISOString()
      }
    }
  }

  if (record.count >= limit.requests) {
    return {
      allowed: false,
      headers: {
        'X-RateLimit-Limit': limit.requests.toString(),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': new Date(record.resetTime).toISOString(),
        'Retry-After': Math.ceil((record.resetTime - now) / 1000).toString()
      }
    }
  }

  record.count++
  return {
    allowed: true,
    headers: {
      'X-RateLimit-Limit': limit.requests.toString(),
      'X-RateLimit-Remaining': (limit.requests - record.count).toString(),
      'X-RateLimit-Reset': new Date(record.resetTime).toISOString()
    }
  }
}

// Bot detection
function isBot(req: Request): boolean {
  const userAgent = req.headers.get('user-agent')?.toLowerCase() || ''
  const bots = [
    'googlebot', 'bingbot', 'slurp', 'duckduckbot', 'baiduspider',
    'yandexbot', 'facebookexternalhit', 'twitterbot', 'rogerbot',
    'linkedinbot', 'embedly', 'quora link preview', 'showyoubot',
    'outbrain', 'pinterest', 'slackbot', 'vkshare', 'w3c_validator',
    'redditbot', 'applebot', 'whatsapp', 'telegrambot', 'google-structured-data-testing-tool'
  ]
  return bots.some(bot => userAgent.includes(bot))
}

// IP blocking (in production, use a proper IP blocking service)
const blockedIPs = new Set<string>() // Add malicious IPs here

function isBlockedIP(req: Request): boolean {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 
             req.headers.get('x-real-ip') || 
             'unknown'
  return blockedIPs.has(ip)
}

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

export default clerkMiddleware(async (auth, req) => {
  const { userId, sessionClaims } = await auth()

  // Security checks first
  if (isBlockedIP(req)) {
    return new Response('Access Denied', { status: 403 })
  }

  // Apply security headers to all responses
  const response = NextResponse.next()
  
  // Add CDN optimization headers based on content type
  const url = req.nextUrl
  
  // Static assets - long-term caching
  if (url.pathname.startsWith('/_next/static/') || 
      url.pathname.startsWith('/static/') ||
      url.pathname.match(/\.(css|js|png|jpg|jpeg|gif|ico|svg|webp|avif|woff|woff2|ttf|eot)$/)) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable')
    response.headers.set('X-CDN-Cache-Control', 'public, max-age=31536000, immutable')
  }
  
  // HTML pages - shorter cache for dynamic content
  else if (url.pathname === '/' || 
           url.pathname.startsWith('/dashboard') ||
           url.pathname.startsWith('/ai-generator') ||
           url.pathname.startsWith('/projects')) {
    response.headers.set('Cache-Control', 'public, max-age=0, must-revalidate')
    response.headers.set('X-CDN-Cache-Control', 'public, max-age=300, s-maxage=600')
  }
  
  // API endpoints - no caching
  else if (url.pathname.startsWith('/api/')) {
    response.headers.set('Cache-Control', 'no-store, must-revalidate')
    response.headers.set('X-CDN-Cache-Control', 'no-cache')
  }
  
  // Add security headers
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })

  // Add additional headers for API routes
  if (req.nextUrl.pathname.startsWith('/api/')) {
    // Rate limiting check
    const rateLimitResult = checkRateLimit(req)
    if (!rateLimitResult.allowed) {
      const rateLimitResponse = new Response('Too Many Requests', { status: 429 })
      Object.entries(rateLimitResult.headers).forEach(([key, value]) => {
        rateLimitResponse.headers.set(key, value)
      })
      return rateLimitResponse
    }

    // Add rate limit headers to successful responses
    Object.entries(rateLimitResult.headers).forEach(([key, value]) => {
      response.headers.set(key, value)
    })

    // API-specific headers
    response.headers.set('API-Version', '1.0')
    response.headers.set('X-API-Status', 'active')
    
    // CORS for API
    response.headers.set('Access-Control-Allow-Origin', process.env.NODE_ENV === 'development' ? '*' : 'https://designos.ai')
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
    response.headers.set('Access-Control-Allow-Credentials', 'true')
    response.headers.set('Access-Control-Max-Age', '86400')
  }

  // Bot handling - allow bots on public routes, block on protected ones
  if (isBot(req) && !isPublicRoute(req)) {
    return new Response('Bot access denied', { status: 403 })
  }

  // Allow public routes
  if (isPublicRoute(req)) {
    return response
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

  // Rate limiting for AI endpoints (additional check beyond general rate limiting)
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

  return response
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
