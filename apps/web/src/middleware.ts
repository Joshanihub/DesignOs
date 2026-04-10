import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken, COOKIE_CONFIG } from '@/lib/auth/auth-utils'

// Public routes that don't require authentication
const publicRoutes = [
  '/',
  '/sign-in',
  '/sign-up', 
  '/api/auth',
  '/api/webhooks',
  '/p/',
  '/terms-of-service',
  '/privacy-policy',
  '/3d-demo',
  '/documentation',
  '/tutorials',
  '/blog',
  '/support',
  '/subscriptions'
]

// Check if route is public
const isPublicRoute = (path: string): boolean => {
  return publicRoutes.some(route => path.startsWith(route))
}

// Get user from JWT token (without database lookup for middleware)
const getUserFromToken = async (token: string) => {
  try {
    const decoded = validateAccessToken(token)
    
    // Return basic user info from token without database lookup
    // Database validation happens in API routes
    return {
      uuid: decoded.userId,
      email: decoded.email,
      name: null, // Will be populated in API routes
      avatar: null,
      plan: 'FREE', // Default plan
      emailVerified: true,
      authProvider: 'local'
    }
  } catch (error) {
    return null
  }
}

// Security headers
const securityHeaders = {
  'X-DNS-Prefetch-Control': 'on',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(),microphone=(),geolocation=(),payment=()',
}

// Rate limiting for API routes
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()
const RATE_LIMIT_WINDOW = 60000
const RATE_LIMIT_MAX = 100

const checkRateLimit = (ip: string, path: string): { allowed: boolean; remaining: number } => {
  const key = `${ip}:${path}`
  const now = Date.now()
  const record = rateLimitStore.get(key)

  if (!record || now > record.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + RATE_LIMIT_WINDOW })
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1 }
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return { allowed: false, remaining: 0 }
  }

  record.count++
  return { allowed: true, remaining: RATE_LIMIT_MAX - record.count }
}

const getClientIP = (req: NextRequest): string => {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
         req.headers.get('x-real-ip') || 
         'unknown'
}

// Main middleware function
export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Skip middleware for static files and public routes
  if (pathname.startsWith('/_next') || 
      pathname.startsWith('/api/health') ||
      pathname.includes('.') || 
      isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  // Get token from cookie
  const token = req.cookies.get(COOKIE_CONFIG.accessToken.name)?.value

  if (!token) {
    // Redirect to sign-in for protected routes
    const signInUrl = new URL('/sign-in', req.url)
    signInUrl.searchParams.set('redirect_url', pathname)
    return NextResponse.redirect(signInUrl)
  }

  // Validate token and get user
  const user = await getUserFromToken(token)

  if (!user) {
    // Clear invalid token and redirect
    const response = NextResponse.redirect(new URL('/sign-in', req.url))
    response.cookies.delete(COOKIE_CONFIG.accessToken.name)
    response.cookies.delete(COOKIE_CONFIG.refreshToken.name)
    return response
  }

  // Create response and apply security headers
  const response = NextResponse.next()
  
  // Add user info to request headers for API routes
  response.headers.set('x-user-id', user.uuid)
  response.headers.set('x-user-email', user.email)
  response.headers.set('x-user-plan', user.plan)

  // Apply security headers
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })

  // Rate limiting for API routes
  if (pathname.startsWith('/api/')) {
    const ip = getClientIP(req)
    const { allowed, remaining } = checkRateLimit(ip, pathname)
    
    response.headers.set('X-RateLimit-Limit', RATE_LIMIT_MAX.toString())
    response.headers.set('X-RateLimit-Remaining', remaining.toString())
    response.headers.set('Cache-Control', 'no-store')
    
    if (!allowed) {
      return new NextResponse(
        JSON.stringify({ error: 'Too Many Requests' }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      )
    }
    
    response.headers.set('API-Version', '1.0')
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
