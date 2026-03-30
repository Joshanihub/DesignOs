import { NextRequest, NextResponse } from "next/server"

// Skip Clerk authentication in development when using mock keys
const SKIP_CLERK_AUTH = process.env.SKIP_CLERK_AUTH === 'true' || 
                        process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.includes('mock') ||
                        process.env.CLERK_SECRET_KEY?.includes('mock');

// Security headers for all responses
const securityHeaders = {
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
  'X-DNS-Prefetch-Control': 'on',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(),microphone=(),geolocation=(),payment=()',
  'X-Download-Options': 'noopen',
  'X-Permitted-Cross-Domain-Policies': 'none',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'cross-origin'
}

// Rate limiting configuration (in-memory for dev)
const rateLimits: Record<string, { requests: number; window: number }> = {
  '/api/ai/generate': { requests: 10, window: 60000 },
  '/api/ai/critique': { requests: 20, window: 60000 },
  '/api/ai/accessibility': { requests: 15, window: 60000 },
  '/api/ai/copy': { requests: 25, window: 60000 },
  '/api/ai/brief': { requests: 20, window: 60000 },
  '/api/ai/shuffle': { requests: 30, window: 60000 },
  '/api/projects': { requests: 100, window: 60000 },
  '/api/designs': { requests: 50, window: 60000 },
  '/api/search': { requests: 60, window: 60000 },
}

const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

function checkRateLimit(req: Request): { allowed: boolean; headers: Record<string, string> } {
  const url = new URL(req.url)
  const path = url.pathname
  const limit = rateLimits[path]
  
  if (!limit) return { allowed: true, headers: {} }

  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
  const key = `${ip}:${path}`
  const now = Date.now()
  const record = rateLimitStore.get(key)

  if (!record || now > record.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + limit.window })
    return { allowed: true, headers: {
      'X-RateLimit-Limit': limit.requests.toString(),
      'X-RateLimit-Remaining': String(limit.requests - 1)
    }}
  }

  if (record.count >= limit.requests) {
    return { allowed: false, headers: {
      'X-RateLimit-Limit': limit.requests.toString(),
      'X-RateLimit-Remaining': '0',
      'Retry-After': String(Math.ceil((record.resetTime - now) / 1000))
    }}
  }

  record.count++
  return { allowed: true, headers: {
    'X-RateLimit-Limit': limit.requests.toString(),
    'X-RateLimit-Remaining': String(limit.requests - record.count)
  }}
}

// Development middleware (no Clerk)
export default function middleware(req: NextRequest): NextResponse {
  const url = req.nextUrl
  const response = NextResponse.next()

  // Apply security headers
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })

  // Static assets - long-term caching
  if (url.pathname.startsWith('/_next/static/') ||
      url.pathname.match(/\.(css|js|png|jpg|jpeg|gif|ico|svg|webp|avif|woff|woff2|ttf|eot)$/)) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  }
  // API endpoints - no caching and rate limiting
  else if (url.pathname.startsWith('/api/')) {
    response.headers.set('Cache-Control', 'no-store, must-revalidate')
    
    // Rate limiting check
    const rateLimitResult = checkRateLimit(req)
    if (!rateLimitResult.allowed) {
      return new NextResponse('Too Many Requests', { 
        status: 429,
        headers: rateLimitResult.headers
      })
    }
    
    // Add rate limit headers
    Object.entries(rateLimitResult.headers).forEach(([key, value]) => {
      response.headers.set(key, value)
    })

    response.headers.set('API-Version', '1.0')
    response.headers.set('X-API-Status', 'active')
    response.headers.set('Access-Control-Allow-Origin', '*')
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
  }
  // HTML pages - shorter cache
  else if (url.pathname === '/' || !url.pathname.includes('.')) {
    response.headers.set('Cache-Control', 'public, max-age=0, must-revalidate')
  }

  return response
}

export const config = {
  matcher: [
    "/((?!.+\\.[\\w]+$|_next).*)",
    "/", "/(api|trpc)(.*)", "/sign-in(.*)", "/sign-up(.*)"
  ],
}
